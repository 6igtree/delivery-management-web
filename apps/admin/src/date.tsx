import { useNavigate, useSearch } from "@tanstack/react-router";

// The Swedish locale writes dates as YYYY-MM-DD, in local time.
const today = () => new Date().toLocaleDateString("sv-SE");

// The date in the URL, so a reload keeps it. Today when the URL has none.
export function useDate() {
  const { date }: { date?: unknown } = useSearch({ strict: false });
  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today();
}

export function DatePicker({ date }: { date: string }) {
  const navigate = useNavigate();
  return (
    <label>
      日付{" "}
      <input
        type="date"
        required
        value={date}
        onChange={(e) => e.target.value && navigate({ to: ".", search: { date: e.target.value } })}
      />
    </label>
  );
}
