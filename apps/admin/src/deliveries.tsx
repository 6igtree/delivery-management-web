import type { InputHTMLAttributes } from "react";
import type { DescMessage, DescMethodUnary, MessageInitShape } from "@bufbuild/protobuf";
import { Code, type ConnectError } from "@connectrpc/connect";
import { createConnectQueryKey, useMutation, useQuery } from "@connectrpc/connect-query";
import { useQueryClient } from "@tanstack/react-query";
import { VehicleService } from "api/admin/v1/master_pb";
import {
  DeliveryEvent,
  DeliveryStatus,
  OrderService,
  TripService,
  type Delivery,
  type DeliveryInput,
  type DeliveryInputSchema,
} from "api/admin/v1/order_pb";

export const statusLabels: Record<DeliveryStatus, string> = {
  [DeliveryStatus.UNSPECIFIED]: "不明",
  [DeliveryStatus.ORDERED]: "受注",
  [DeliveryStatus.ASSIGNED]: "配車済み",
  [DeliveryStatus.IN_TRANSIT]: "配送中",
  [DeliveryStatus.COMPLETED]: "完了",
  [DeliveryStatus.ABSENT]: "不在",
  [DeliveryStatus.CANCELED]: "キャンセル",
};

const eventLabels: Record<Exclude<DeliveryEvent, DeliveryEvent.UNSPECIFIED>, string> = {
  [DeliveryEvent.LOAD]: "積み込み",
  [DeliveryEvent.COMPLETE]: "完了",
  [DeliveryEvent.ABSENT]: "不在",
  [DeliveryEvent.CANCEL]: "キャンセル",
};

const errorMessages: Partial<Record<Code, string>> = {
  [Code.InvalidArgument]: "入力に不備があります。空の欄がないか確かめてください。",
};

// precondition explains a FailedPrecondition from the control that sent the request.
export function errorMessage(error: ConnectError, precondition?: string) {
  const messages = { ...errorMessages, [Code.FailedPrecondition]: precondition };
  return messages[error.code] ?? error.message;
}

export function nameOf(list: { id: string; name: string }[], id: string) {
  return list.find((item) => item.id === id)?.name ?? "";
}

// Assigning changes both a trip and its deliveries' status, so every change refreshes orders and trips.
// A rejected change refreshes too, so its message reads against the current status.
export function useDeliveryMutation<I extends DescMessage, O extends DescMessage>(
  method: DescMethodUnary<I, O>,
  mutationKey?: string[],
) {
  const queryClient = useQueryClient();
  return useMutation(method, {
    mutationKey,
    onSettled: () =>
      Promise.all(
        [OrderService, TripService].map((schema) =>
          queryClient.invalidateQueries({ queryKey: createConnectQueryKey({ schema, cardinality: undefined }) }),
        ),
      ),
  });
}

// One delivery as the form edits it: every field a string, as the inputs hold it.
export type DeliveryDraft = {
  date: string;
  timeFrom: string;
  timeTo: string;
  pickupName: string;
  pickupAddress: string;
  dropoffName: string;
  dropoffAddress: string;
  item: string;
  quantity: string;
  weightKg: string;
  vehicleTypeId: string;
  memo: string;
};

const labels: Record<keyof DeliveryDraft, string> = {
  date: "日付",
  timeFrom: "何時から",
  timeTo: "何時まで",
  pickupName: "集荷先",
  pickupAddress: "集荷先の住所",
  dropoffName: "届け先",
  dropoffAddress: "届け先の住所",
  item: "品目",
  quantity: "個数",
  weightKg: "重さ（kg）",
  vehicleTypeId: "車種",
  memo: "メモ",
};

export function blankDraft(date: string): DeliveryDraft {
  return { ...toDraft(), date };
}

export function toDraft(input?: DeliveryInput): DeliveryDraft {
  return {
    date: input?.date ?? "",
    timeFrom: input?.timeFrom ?? "",
    timeTo: input?.timeTo ?? "",
    pickupName: input?.pickup?.name ?? "",
    pickupAddress: input?.pickup?.address ?? "",
    dropoffName: input?.dropoff?.name ?? "",
    dropoffAddress: input?.dropoff?.address ?? "",
    item: input?.cargo?.item ?? "",
    quantity: input?.cargo ? String(input.cargo.quantity) : "",
    weightKg: input?.cargo?.weightKg ? String(input.cargo.weightKg) : "",
    vehicleTypeId: input?.vehicleTypeId ?? "",
    memo: input?.memo ?? "",
  };
}

export function toInput(draft: DeliveryDraft): MessageInitShape<typeof DeliveryInputSchema> {
  return {
    date: draft.date,
    timeFrom: draft.timeFrom,
    timeTo: draft.timeTo,
    pickup: { name: draft.pickupName, address: draft.pickupAddress },
    dropoff: { name: draft.dropoffName, address: draft.dropoffAddress },
    cargo: { item: draft.item, quantity: Number(draft.quantity), weightKg: Number(draft.weightKg) },
    vehicleTypeId: draft.vehicleTypeId,
    memo: draft.memo,
  };
}

export function DeliveryFields({ value, onChange }: { value: DeliveryDraft; onChange: (value: DeliveryDraft) => void }) {
  const vehicleTypes = useQuery(VehicleService.method.listVehicleTypes).data?.vehicleTypes ?? [];
  const input = (name: keyof DeliveryDraft, props?: InputHTMLAttributes<HTMLInputElement>) => (
    <input
      aria-label={labels[name]}
      placeholder={labels[name]}
      value={value[name]}
      onChange={(e) => onChange({ ...value, [name]: e.target.value })}
      {...props}
    />
  );
  return (
    <div className="fields">
      <div>
        {input("date", { type: "date", required: true })}
        {input("timeFrom", { type: "time" })}〜{input("timeTo", { type: "time" })}
        <select
          aria-label={labels.vehicleTypeId}
          required
          value={value.vehicleTypeId}
          onChange={(e) => onChange({ ...value, vehicleTypeId: e.target.value })}
        >
          <option value="" disabled>
            車種を選ぶ
          </option>
          {vehicleTypes.map((vehicleType) => (
            <option key={vehicleType.id} value={vehicleType.id}>
              {vehicleType.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        {input("pickupName", { required: true })}
        {input("pickupAddress", { required: true })}→{input("dropoffName", { required: true })}
        {input("dropoffAddress", { required: true })}
      </div>
      <div>
        {input("item", { required: true })}
        {input("quantity", { type: "number", min: 1, required: true })}
        {input("weightKg", { type: "number", min: 0 })}
        {input("memo")}
      </div>
    </div>
  );
}

export function DeliverySummary({ delivery }: { delivery: Delivery }) {
  const vehicleTypes = useQuery(VehicleService.method.listVehicleTypes).data?.vehicleTypes ?? [];
  const d = toDraft(delivery.input);
  return (
    <div className="summary">
      <span>
        {d.date.slice(5).replace("-", "/")} {d.timeFrom || d.timeTo ? `${d.timeFrom}〜${d.timeTo}` : "時間指定なし"}
      </span>
      <span>
        {d.pickupName}（{d.pickupAddress}）→ {d.dropoffName}（{d.dropoffAddress}）
      </span>
      <span>
        {d.item} {d.quantity}個{d.weightKg && ` ${d.weightKg}kg`}
      </span>
      <span>{nameOf(vehicleTypes, d.vehicleTypeId)}</span>
      {d.memo && <span>{d.memo}</span>}
      <strong>{statusLabels[delivery.status]}</strong>
    </div>
  );
}

export function EventButton({ delivery, event }: { delivery: Delivery; event: keyof typeof eventLabels }) {
  const apply = useDeliveryMutation(OrderService.method.applyDeliveryEvent);
  const label = eventLabels[event];
  return (
    <>
      <button type="button" disabled={apply.isPending} onClick={() => apply.mutate({ id: delivery.id, event })}>
        {label}
      </button>
      {apply.error && (
        <span role="alert">
          {errorMessage(apply.error, `この配送は「${statusLabels[delivery.status]}」なので「${label}」にはできません。`)}
        </span>
      )}
    </>
  );
}
