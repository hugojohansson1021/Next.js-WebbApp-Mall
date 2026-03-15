import ContactForm from "../components/ContactForm";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

export const metadata = {
  title: "Kontakta oss",
  description: "Kontakta oss för frågor och information.",
};

export default function page() {
  return (
    <>
      <Navbar />
      <br />
      <br />
      <br />
      <ContactForm />
      <Footer />
    </>
  );
}
