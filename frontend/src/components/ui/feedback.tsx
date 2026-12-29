import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";
export function Feedback({
  message,
  success = false,
}: {
  message: string;
  success?: boolean;
}) {
  return (
    <div
      className={`feedback ${success ? "success" : ""}`}
      role={success ? "status" : "alert"}
    >
      {success ? (
        <CheckCircle2 size={19} aria-hidden="true" />
      ) : (
        <AlertCircle size={19} aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
}
export function Spinner() {
  return <LoaderCircle className="spinner" size={18} aria-hidden="true" />;
}
