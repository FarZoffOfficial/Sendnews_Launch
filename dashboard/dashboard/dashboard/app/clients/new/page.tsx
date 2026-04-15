import { ClientForm } from "@/components/client-form";

export default function NewClientPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-300">← Back</a>
        <h1 className="text-2xl font-bold mt-2">New Client</h1>
      </div>
      <ClientForm />
    </div>
  );
}
