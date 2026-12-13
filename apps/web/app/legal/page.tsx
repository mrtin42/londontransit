import PageHeader from "@/components/page-header";
import { CONTACT_URL } from "@/lib/site";

export default function LegalPage() {
  return (
    <main>
      <PageHeader title="Legal information">Important legal information regarding the use of our services.</PageHeader>
      <div className="bg-enamel px-5 py-14 text-ink md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="prose-legal">
            <h2>Terms of Service</h2>
            <p>By using our services, you agree to comply with our terms and conditions. Please read them carefully.</p>
            <p><a href="/legal/terms">Read the full Terms of Service</a></p>
            <h2>Privacy Policy</h2>
            <p>We value your privacy and are committed to protecting your personal information. Our privacy policy outlines how we collect, use, and protect your data.</p>
            <p><a href="/legal/privacy">Read the full Privacy Policy</a></p>
            <h2>Contact Us</h2>
            <p>If you have any questions or concerns regarding our legal policies, please feel free to contact us.</p>
            <p><a href={CONTACT_URL}>Contact us</a></p>
          </div>
        </div>
      </div>
    </main>
  );
}
