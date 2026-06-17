import { MapPin, Phone, Mail, Clock } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await prisma.settings.findMany({
    where: { key: { in: ['whatsapp_number', 'contact_email'] } }
  });
  
  const cfg: Record<string, string> = {};
  settings.forEach(s => { cfg[s.key] = s.value });

  const waNumber = cfg['whatsapp_number'] || '254710896687';
  const email = cfg['contact_email'] || 'info@mysparezone.co.ke';
  const formattedWa = `+${waNumber.substring(0, 3)} ${waNumber.substring(3, 6)} ${waNumber.substring(6)}`;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-charcoal text-white pt-32 pb-16 px-4 text-center">
        <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
        <p className="text-gray-300 max-w-2xl mx-auto">
          We are here to help you find the right spare parts. Reach out to us via WhatsApp, phone, or visit our store.
        </p>
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Contact Info */}
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-charcoal mb-6">Get in Touch</h2>
            <p className="text-gray-600 mb-8">
              Whether you have a question about a specific part, pricing, or need expert advice, our team is ready to assist you.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Phone size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Call or WhatsApp</h3>
                <p className="text-gray-600 mt-1">{formattedWa}</p>
                <a href={`https://wa.me/${waNumber}`} className="text-accent font-medium mt-1 inline-block hover:underline">Chat on WhatsApp &rarr;</a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Email Us</h3>
                <p className="text-gray-600 mt-1">{email}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Location</h3>
                <p className="text-gray-600 mt-1">Nairobi, Kenya</p>
                <p className="text-sm text-gray-500 mt-1">Deliveries available nationwide</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Business Hours</h3>
                <p className="text-gray-600 mt-1">Mon - Fri: 8:00 AM - 6:00 PM</p>
                <p className="text-gray-600">Saturday: 9:00 AM - 2:00 PM</p>
                <p className="text-gray-600">Sunday: Closed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-charcoal mb-6">Send us a Message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
