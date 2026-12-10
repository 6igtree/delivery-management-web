import { useState } from "react";
import { skipToken, useMutation, useQuery } from "@connectrpc/connect-query";
import { PayoutService, PayoutStatus } from "api/admin/v1/payout_pb";

export function PayoutPage() {
  const [payeeId, setPayeeId] = useState("");
  const [closingDate, setClosingDate] = useState("");
  const key = { payeeId, closingDate };
  const ready = payeeId !== "" && closingDate !== "";

  const payout = useQuery(PayoutService.method.getPayout, ready ? { key } : skipToken, { retry: false });
  const onSuccess = () => payout.refetch();
  const start = useMutation(PayoutService.method.startPayout, { onSuccess });
  const approve = useMutation(PayoutService.method.approvePayout, { onSuccess });

  const status = payout.data?.payout?.status;
  const error = start.error ?? approve.error ?? payout.error;

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 420, margin: "2rem auto", display: "grid", gap: "1rem" }}>
      <h1>外注への支払い</h1>
      <label>
        支払先 ID <input value={payeeId} onChange={(e) => setPayeeId(e.target.value)} />
      </label>
      <label>
        締め日 <input type="date" value={closingDate} onChange={(e) => setClosingDate(e.target.value)} />
      </label>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button disabled={!ready || start.isPending} onClick={() => start.mutate({ key })}>
          開始
        </button>
        <button disabled={!ready || approve.isPending} onClick={() => approve.mutate({ key })}>
          承認
        </button>
      </div>
      <p>状態: {status === undefined ? "—" : PayoutStatus[status]}</p>
      {error && <p role="alert">{error.message}</p>}
    </main>
  );
}
