import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_INVENTORY_URL || 'https://blsxxzjjhycxomnbveki.supabase.co';
const key = import.meta.env.VITE_INVENTORY_PUBLISHABLE_KEY || 'sb_publishable_pOd3mPeGqAgZn-WJz6PMTw_b33v7hVc';
// Reserved domain for internal Auth aliases. Staff access is granted by UUID only.
function staffAlias(username: string) {
  const name = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,40}$/.test(name)) throw new Error('Check your username and password.');
  return name + '@staff.example.com';
}
const client = url && key ? createClient(url, key, {
  auth: { storage: window.sessionStorage, detectSessionInUrl: false },
}) : null;

export const configured = Boolean(client);
export const categories = ['Sedan', 'SUV', 'Truck', 'Hatchback', 'Van', 'Other'];
export type Listing = {
  make: string; model: string; year: number; type: string; price: number; specs: string;
};
export type Vehicle = Listing & { id: number; photos: string[]; images: string[]; image: string };

function db() {
  if (!client) throw new Error('Inventory is not connected yet.');
  return client;
}
const bucket = () => db().storage.from('vehicle-photos');

export const inventoryService = {
  async login(username: string, password: string) {
    if (!configured) throw new Error('Staff login is awaiting setup.');
    const { data, error } = await db().auth.signInWithPassword({ email: staffAlias(username), password });
    if (error || !data.user) throw new Error('Could not sign in. Check your username and password and try again.');
    try {
      const result = await db().from('inventory_staff').select('user_id')
        .eq('user_id', data.user.id).maybeSingle();
      if (!result.data || result.error) throw new Error('Staff access has not been granted.');
    } catch (err) {
      await db().auth.signOut({ scope: 'local' });
      throw err;
    }
  },

  async logout() {
    const { error } = await db().auth.signOut({ scope: 'local' });
    if (error) throw error;
  },

  async getVehicles(): Promise<Vehicle[]> {
    const { data, error } = await db().from('inventory').select('*').order('id', { ascending: false });
    if (error) throw error;
    return data.map(row => {
      const images = row.photos.map((path: string) => bucket().getPublicUrl(path).data.publicUrl);
      return { ...row, images, image: images[0] } as Vehicle;
    });
  },

  async publish(listing: Listing, files: Blob[]) {
    if (!files.length || files.length > 6) throw new Error('Choose one to six photos.');
    const photos: string[] = [];
    try {
      for (const file of files) {
        const path = crypto.randomUUID() + '.jpg';
        const { error } = await bucket().upload(path, file, { contentType: 'image/jpeg' });
        if (error) throw new Error('Photo upload failed. Check your connection and staff access.');
        photos.push(path);
      }
    } catch (err) {
      if (photos.length) await bucket().remove(photos);
      throw err;
    }
    const { error } = await db().from('inventory').insert({ ...listing, photos });
    if (error) {
      // On an ambiguous network failure the row might already exist.
      if (error.code) await bucket().remove(photos);
      throw new Error('Could not confirm publication. Check the inventory before retrying.');
    }
  },

  async remove(id: number) {
    const { data, error } = await db().from('inventory').delete().eq('id', id).select('photos').single();
    if (error) throw new Error('Could not remove this listing. Refresh and check your staff access.');
    const cleanup = await bucket().remove(data.photos);
    return !cleanup.error;
  },
};
