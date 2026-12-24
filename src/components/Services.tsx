import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Ship, Truck, FileText, CheckCircle2 } from 'lucide-react';

const SERVICES = [
  {
    title: 'Commercial Clearing',
    description: 'Expert handling of commercial goods clearance, ensuring compliance with all customs regulations and minimizing delays.',
    icon: FileText,
  },
  {
    title: 'Import & Export',
    description: 'Comprehensive logistics solutions for both importers and exporters, managing documentation and freight movement seamlessly.',
    icon: Ship,
  },
  {
    title: 'Duty Rebates',
    description: 'Specialized assistance for Civil Servants and Returning Residents to access duty rebates and exemptions efficiently.',
    icon: CheckCircle2,
  },
  {
    title: 'Commercial Cargo',
    description: 'Reliable transportation and clearance for bulk commercial cargo, tailored to meet your business supply chain needs.',
    icon: Truck,
  },
];

export default function Services() {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="frame">
        <p className="label">Our services</p>
        <h2 className="mt-4 mb-10">How we can help</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES.map(({title, icon: Icon, description}, index) => (
            <motion.a key={title}
              href={'https://wa.me/263712510721?text=' + encodeURIComponent('Hello, I need help with ' + title + '. What documents do I need?')}
              target="_blank" rel="noopener noreferrer"
              initial={{ y: 14 }} whileInView={{ y: 0 }} viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="flex flex-col p-6 bg-surface hover:bg-accent hover:text-white transition-colors group rounded-lg">
              <Icon size={34} className="text-primary mb-8"/>
              <h3 className="font-bold text-xl tracking-tight mb-3">{title}</h3>
              <p className="opacity-80 leading-relaxed mb-8">{description}</p>
              <span className="mt-auto flex items-center justify-between border-t border-current/20 pt-4 text-sm font-semibold">
                Ask on WhatsApp <ArrowUpRight className="text-primary group-hover:rotate-45 transition-transform"/>
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
