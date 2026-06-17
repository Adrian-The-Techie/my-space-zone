import { ShieldCheck, Truck, Clock, Wrench } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-charcoal text-white pt-32 pb-16 px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">About My Spare Zone</h1>
        <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
          Kenya's leading platform for premium automotive spare parts, dedicated to keeping your vehicle on the road safely and efficiently.
        </p>
      </section>

      {/* Story Section */}
      <section className="py-16 px-4 max-w-7xl mx-auto flex flex-col md:flex-row gap-12 items-center">
        <div className="md:w-1/2">
          <div className="aspect-video bg-gray-200 rounded-xl overflow-hidden flex items-center justify-center text-gray-400">
            [Workshop/Team Image]
          </div>
        </div>
        <div className="md:w-1/2 space-y-6">
          <h2 className="text-3xl font-bold text-charcoal">Our Story</h2>
          <p className="text-gray-600 leading-relaxed">
            Founded with a passion for automobiles and a commitment to quality, My Spare Zone has grown to become the trusted source for genuine and high-quality aftermarket auto parts in Kenya.
          </p>
          <p className="text-gray-600 leading-relaxed">
            We understand the challenges vehicle owners face when searching for reliable parts. That's why we have built a comprehensive catalog spanning Japanese, European, and local vehicles, ensuring that whether you need an engine component, suspension part, or just regular service items, you can find them here quickly and easily.
          </p>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-charcoal mb-12">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "Quality Guaranteed", icon: ShieldCheck, desc: "We source exclusively from reputable manufacturers and authorized distributors." },
              { title: "Fast Delivery", icon: Truck, desc: "Nationwide delivery ensuring your parts reach you when you need them." },
              { title: "Expert Support", icon: Wrench, desc: "Our team of automotive experts is always ready to help you find the right part." },
              { title: "Reliability", icon: Clock, desc: "We understand that time is money; we aim for prompt responses and quick turnarounds." }
            ].map((value, i) => {
              const Icon = value.icon;
              return (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                    <Icon size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                  <p className="text-gray-600 text-sm">{value.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
