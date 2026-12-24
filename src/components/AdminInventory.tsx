import { useEffect, useState, type FormEvent } from 'react';
import { categories, configured, inventoryService, type Vehicle } from '../lib/inventoryService';

async function compress(file: File): Promise<Blob> {
  if (file.size > 15000000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    throw new Error('Choose JPEG, PNG or WebP photos up to 15 MB each.');
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob && blob.size <= 2097152 ? resolve(blob) : reject(new Error('Try a smaller photo.')),
    'image/jpeg', 0.82));
}

function Preview({ photo }: { photo: Blob }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    const url = URL.createObjectURL(photo);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  return <img src={src || undefined} alt="Selected vehicle" className="aspect-[4/3] object-cover rounded" />;
}

export default function AdminInventory() {
  const [staff, setStaff] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [cars, setCars] = useState<Vehicle[] | null>(null);
  const [photos, setPhotos] = useState<Blob[]>([]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try { await action(); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Please retry.'); }
    finally { setBusy(false); }
  }

  async function refresh() {
    try { setCars(await inventoryService.getVehicles()); }
    catch { setCars(null); }
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? '').trim();
    run(async () => {
      if (!staff) {
        await inventoryService.login(field('username'), String(data.get('password')));
        form.reset();
        setStaff(true);
        await refresh();
        return;
      }
      if (!field('make') || !field('model')) throw new Error('Enter a make and model.');
      await inventoryService.publish({
        make: field('make'), model: field('model'), type: field('type'),
        year: Number(field('year')), price: Number(field('price')), specs: field('specs'),
      }, photos);
      form.reset();
      setPhotos([]);
      setMessage('Vehicle published on the website.');
      await refresh();
    });
  }

  const notice = <p role="status" className="font-medium text-sm">{busy ? 'Working…' : message}</p>;
  return <div className="min-h-screen bg-surface pt-32 pb-16 px-5">
    {!staff ? <form onSubmit={submit} className="inventory-form mx-auto max-w-sm bg-white rounded-xl shadow-sm p-7 space-y-5">
      <h1 className="text-3xl font-bold">Staff login</h1>
      {configured ? <>
        <label>Username<input required name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={40}/></label>
        <label>Password<input required type="password" name="password" autoComplete="current-password"/></label>
        {notice}
        <button className="action w-full" disabled={busy}>Access dashboard</button>
      </> : <p>Inventory setup is pending. Staff login will be available once the database is connected.</p>}
    </form> : <div className="mx-auto max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-bold text-2xl">Manage vehicles</h1>
        <button disabled={busy} className="underline" onClick={() => run(async () => {
          await inventoryService.logout();
          setPhotos([]); setCars(null); setStaff(false);
        })}>Log out</button>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <form onSubmit={submit} className="inventory-form bg-white rounded-xl p-6">
          <fieldset disabled={busy} className="space-y-4">
            <legend className="font-bold text-xl mb-4">Add vehicle</legend>
            <div className="grid grid-cols-2 gap-4">
              <label>Make<input name="make" required maxLength={60} placeholder="Toyota"/></label>
              <label>Model<input name="model" required maxLength={80} placeholder="Hilux"/></label>
              <label>Year<input name="year" type="number" required min={1886} max={2100}/></label>
              <label>Body type<select name="type">{categories.map(c => <option key={c}>{c}</option>)}</select></label>
            </div>
            <label>Price in USD (optional, public)<input type="number" min={1} max={2147483647} name="price" placeholder="Leave blank for price on enquiry"/></label>
            <label>Specifications<textarea name="specs" maxLength={600} rows={3} placeholder="Mileage, engine size, fuel, transmission and condition"/></label>
            <label>Photos (1–6, first image is the cover)
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => {
                const files = Array.from<File>(e.target.files || []);
                e.target.value = '';
                run(async () => {
                  if (photos.length + files.length > 6) throw new Error('Choose up to six photos.');
                  const added = [];
                  for (const file of files) added.push(await compress(file));
                  setPhotos([...photos, ...added]);
                });
              }}/>
            </label>
            <div className="grid grid-cols-3 gap-3">{photos.map((photo,i) =>
              <div key={i}><Preview photo={photo}/><button type="button" className="text-sm underline"
                onClick={() => setPhotos(photos.filter((_,j) => i !== j))}>Remove</button></div>)}</div>
            {notice}
            <button disabled={!photos.length} className="action w-full">Publish vehicle</button>
          </fieldset>
        </form>
        <section className="bg-white rounded-xl p-6">
          <h2 className="text-xl! font-bold mb-4">Published vehicles</h2>
          {!cars && <button className="underline" disabled={busy} onClick={() => run(refresh)}>Reload inventory</button>}
          {cars?.length === 0 && <p>No vehicles published yet.</p>}
          {cars?.map(car => <div key={car.id} className="flex gap-3 items-center py-4 border-t border-gray-200">
            <img className="w-16 h-14 object-cover rounded" src={car.image} alt=""/>
            <span className="grow break-all">{car.year} {car.make} {car.model}</span>
            <button disabled={busy} className="text-red-700" onClick={() => {
              if (window.confirm('Remove ' + car.make + ' ' + car.model + ' and its photos?')) run(async () => {
                const clean = await inventoryService.remove(car.id);
                setMessage(clean ? 'Vehicle removed.' : 'Listing removed. Check photo storage for leftover files.');
                await refresh();
              });
            }}>Delete</button>
          </div>)}
        </section>
      </div>
    </div>}
  </div>;
}
