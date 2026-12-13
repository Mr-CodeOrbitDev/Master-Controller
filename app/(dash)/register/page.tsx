import { Rise } from "@/components/motion";
import RegisterWizard from "@/components/RegisterWizard";

export default function Register() {
  return (
    <>
      <Rise>
        <h1 className="text-4xl font-semibold">App Register</h1>
        <p className="mt-1 text-ink/70">Upload, choose permissions, then connect with an App ID and API key.</p>
      </Rise>
      <Rise i={1} className="mt-8">
        <RegisterWizard />
      </Rise>
    </>
  );
}
