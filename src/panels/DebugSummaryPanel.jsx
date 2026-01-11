import Card from "../ui/Card";
import SectionTitle from "../ui/SectionTitle";

export default function DebugSummaryPanel({ domain, error }) {
  return (
    <div className="space-y-4 sticky top-6">
      <Card>
        <SectionTitle
          title="Estado del dominio"
          subtitle="Fuente de verdad actual"
        />

        {error ? (
          <p className="text-sm text-red-600">
            {error.message}
          </p>
        ) : (
          <p className="text-sm text-green-600">
            Sin errores
          </p>
        )}
      </Card>

      <Card>
        <SectionTitle title="Snapshot completo" />

        <pre className="text-xs overflow-auto max-h-[70vh]">
          {JSON.stringify(domain, null, 2)}
        </pre>
      </Card>
    </div>
  );
}
