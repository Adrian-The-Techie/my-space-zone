"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";

const tabs = [
  { id: "parts", label: "Parts" },
  { id: "vehicles", label: "Vehicles" },
  { id: "brands", label: "Brands" },
];

type HeroSectionProps = {
  categories: { id: string; name: string; slug: string }[];
  vehicles: { id: string; make: string; models: { id: string; name: string }[] }[];
};

export default function HeroSection({ categories, vehicles }: HeroSectionProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("parts");
  
  // New Filter States
  const [query, setQuery] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (make) params.set("make", make);
    if (model) params.set("model", model);
    if (year) params.set("year", year);
    router.push(`/products?${params.toString()}`);
  };

  const selectedVehicle = vehicles.find((v) => v.make.toLowerCase() === make.toLowerCase());
  const availableModels = selectedVehicle ? selectedVehicle.models : [];

  // Generate an array of years from current year down to 1980
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1980 + 1 }, (_, i) => currentYear - i);

  return (
    <section
      style={{
        backgroundImage: "url('/hero-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
      className="relative w-full min-h-[90vh] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Dark gradient overlay */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background: "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.65) 60%, rgba(0,0,0,0.80) 100%)",
        }}
      />

      {/* Hero Content */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 pt-24 md:pt-32 flex flex-col items-center text-center">
        {/* Eyebrow */}
        <p className="text-xs md:text-sm font-semibold tracking-[0.25em] uppercase text-gray-300 mb-4">
          Your Trusted Spare Parts Partner
        </p>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-4 drop-shadow-lg">
          Find the Right Part<br className="hidden sm:block" /> for Your Vehicle
        </h1>

        {/* Subheading */}
        <p className="text-gray-300 text-base md:text-lg mb-10 max-w-xl">
          Genuine &amp; aftermarket parts for Japanese, European, and local vehicles — sourced fast.
        </p>

        {/* Tabs */}
        <div className="flex gap-6 mb-0 border-b border-white/20 w-full max-w-4xl justify-center">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm md:text-base font-semibold transition-all relative ${
                activeTab === tab.id
                  ? "text-white"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Search Card */}
        <form
          onSubmit={handleSearch}
          className="w-full max-w-4xl bg-white rounded-b-2xl rounded-tr-2xl shadow-2xl flex flex-col md:flex-row items-stretch"
        >
          {/* PRODUCT / PART NAME */}
          <div className="flex-[1.5] px-4 py-4 border-b md:border-b-0 md:border-r border-gray-200">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 text-left">
              Part Name
            </label>
            <input
              type="text"
              list="categories-list"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Air Filter"
              className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent"
            />
            <datalist id="categories-list">
              {categories.map(c => <option key={c.id} value={c.name} />)}
            </datalist>
          </div>

          {/* MAKE */}
          <div className="flex-1 px-4 py-4 border-b md:border-b-0 md:border-r border-gray-200">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 text-left">
              Brand (Make)
            </label>
            <select
              value={make}
              onChange={(e) => {
                setMake(e.target.value);
                setModel(""); // Reset model when make changes
              }}
              className="w-full text-sm text-gray-700 focus:outline-none bg-transparent appearance-none cursor-pointer"
            >
              <option value="">Any Brand</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.make.toLowerCase()}>
                  {v.make}
                </option>
              ))}
            </select>
          </div>

          {/* MODEL */}
          <div className="flex-1 px-4 py-4 border-b md:border-b-0 md:border-r border-gray-200">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 text-left">
              Model
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={!make}
              className="w-full text-sm text-gray-700 focus:outline-none bg-transparent appearance-none cursor-pointer disabled:opacity-50"
            >
              <option value="">Any Model</option>
              {availableModels.map((m) => (
                <option key={m.id} value={m.name.toLowerCase()}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* YEAR */}
          <div className="flex-1 px-4 py-4 border-b md:border-b-0 border-gray-200">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 text-left">
              Year
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full text-sm text-gray-700 focus:outline-none bg-transparent appearance-none cursor-pointer"
            >
              <option value="">Any Year</option>
              {years.map((y) => (
                <option key={y} value={y.toString()}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <div className="flex items-stretch">
            <button
              type="submit"
              className="w-full md:w-auto flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-8 py-4 md:py-0 md:rounded-br-2xl transition-colors text-sm whitespace-nowrap rounded-b-2xl md:rounded-bl-none"
            >
              <Search size={16} />
              SEARCH
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
