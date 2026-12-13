import PageHeader from "@/components/page-header";

export default function Page() {
  return (
    <main>
      <PageHeader title="Terms of Service">Please read these terms carefully before using our service.</PageHeader>
      <div className="bg-enamel px-5 py-14 text-ink md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="prose-legal">
            <h2>1. Acceptance of Terms</h2>
            <p>
              By using our service, you agree to these terms and conditions. If you do not agree, please do not use our service.
            </p>
            <h2>2. Service Description</h2>
            <p>
              LondonTransit (the "Service", the "Bot" or "we") provides real-time Transport for London (TfL) information to users via Discord slash commands. The Service is designed to enhance the user experience by providing accurate and timely TfL data.
            </p>
            <h2>3. User Responsibilities</h2>
            <p>
              Users are responsible for ensuring that their use of the Service complies with all applicable laws and regulations. Users must not use the Service for any illegal or unauthorized purpose.
            </p>
            <h2>4. Data Usage</h2>
            <p>
              Refer to our <a href="/legal/privacy">Privacy Policy</a> for information on how we collect, use, and protect your data.
            </p>
            <h2>5. Changes to Terms</h2>
            <p>
              We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting on our website or GitHub repository, whichever holds the most recent version. Your continued use of the Service after any changes constitutes your acceptance of the new terms.
            </p>
            <h2>6. Limitation of Liability</h2>
            <p>
              The Service is provided "as is" and we make no warranties or representations about the accuracy or completeness of the information provided. We will not be liable for any damages arising from your use of the Service, including but not limited to direct, indirect, incidental, or consequential damages.
            </p>
            <h2>7. Service Termination</h2>
            <p>
              We reserve the right to terminate or suspend access to the Service at any time, without notice, for conduct that we believe violates these terms or is harmful to other users of the Service, us, or third parties, or for any other reason.
            </p>
            <h2>8. Contact Information</h2>
            <p>
              If you have any questions about these terms, please contact us via our <a href="https://md3v.co.uk/contact">developer's contact page</a>.
            </p>
            <h2>9. Governing Law</h2>
            <p>
              These terms shall be governed by and construed in accordance with the laws of England and Wales, without regard to its conflict of law principles. Any disputes arising out of or related to these terms or the Service shall be subject to the exclusive jurisdiction of the courts of England and Wales.
            </p>
            <h2>10. Entire Agreement</h2>
            <p>
              These terms constitute the entire agreement between you and us regarding your use of the Service and supersede any prior agreements or understandings, whether written or oral, relating to the subject matter of these terms.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
