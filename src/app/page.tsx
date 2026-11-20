import Hero from "@/components/home/Hero";
import LabStats from "@/components/home/LabStats";
import LabOfferings from "@/components/home/LabOfferings";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <LabStats />
      <LabOfferings />
    </main>
  );
}
