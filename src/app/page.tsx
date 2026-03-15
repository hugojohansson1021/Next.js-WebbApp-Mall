import type { Metadata } from "next";
import DynamicNavbar from "./components/DynamicNavbar";
import Footer from "./components/Footer";
import HomePage from "./components/HomePage";

export const metadata: Metadata = {
  title: "Min Webbapp",
  description: "Beskrivning av din webbapp",
};

export default function Home() {
  return (
    <>
      <DynamicNavbar />
      <HomePage />
      <Footer />
    </>
  );
}
