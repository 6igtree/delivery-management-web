import { useRef, useState } from "react";
import { useQuery } from "@connectrpc/connect-query";
import { ShipperService, type Shipper } from "api/admin/v1/master_pb";
import { DeliveryEvent, DeliveryStatus, OrderService, type Delivery, type Order } from "api/admin/v1/order_pb";
import { DatePicker, useDate } from "./date";
import {
  blankDraft,
  DeliveryFields,
  DeliverySummary,
  errorMessage,
  EventButton,
  nameOf,
  statusLabels,
  toDraft,
  toInput,
  useDeliveryMutation,
  type DeliveryDraft,
} from "./deliveries";

type OrderDraft = { shipperId: string; deliveries: DeliveryDraft[] };

export function OrdersPage() {
  const date = useDate();
  const orders = useQuery(OrderService.method.listOrders, { date });
  const shippers = useQuery(ShipperService.method.listShippers).data?.shippers ?? [];
  // Unsaved input. Until the user types, the form is blank on the selected date.
  const [draft, setDraft] = useState<OrderDraft>();
  const formHeading = useRef<HTMLHeadingElement>(null);

  const copy = (order: Order) => {
    setDraft({
      shipperId: order.shipperId,
      deliveries: order.deliveries.map((delivery) => ({ ...toDraft(delivery.input), date })),
    });
    formHeading.current?.scrollIntoView();
  };

  return (
    <main className="wide">
      <h1>受注</h1>
      <DatePicker date={date} />
      <h2 ref={formHeading}>受注を入れる</h2>
      <OrderForm
        date={date}
        draft={draft ?? { shipperId: "", deliveries: [blankDraft(date)] }}
        setDraft={setDraft}
        shippers={shippers}
      />
      <h2>この日の受注</h2>
      {orders.error ? (
        <p role="alert">一覧を読み込めませんでした。{errorMessage(orders.error)}</p>
      ) : orders.data === undefined ? (
        <p>読み込み中…</p>
      ) : orders.data.orders.length === 0 ? (
        <p>この日の受注はありません。</p>
      ) : (
        <ul>
          {orders.data.orders.map((order) => (
            <li key={order.id}>
              <h3>
                {nameOf(shippers, order.shipperId)}{" "}
                <button type="button" onClick={() => copy(order)}>
                  複製
                </button>
              </h3>
              <ul>
                {order.deliveries.map((delivery) => (
                  <DeliveryItem key={delivery.id} delivery={delivery} />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function OrderForm({
  date,
  draft,
  setDraft,
  shippers,
}: {
  date: string;
  draft: OrderDraft;
  setDraft: (draft: OrderDraft | undefined) => void;
  shippers: Shipper[];
}) {
  const create = useDeliveryMutation(OrderService.method.createOrder);
  const setDeliveries = (deliveries: DeliveryDraft[]) => setDraft({ ...draft, deliveries });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        create.mutate(
          { shipperId: draft.shipperId, deliveries: draft.deliveries.map(toInput) },
          { onSuccess: () => setDraft(undefined) },
        );
      }}
    >
      <select
        aria-label="荷主"
        required
        value={draft.shipperId}
        onChange={(e) => setDraft({ ...draft, shipperId: e.target.value })}
      >
        <option value="" disabled>
          荷主を選ぶ
        </option>
        {shippers.map((shipper) => (
          <option key={shipper.id} value={shipper.id}>
            {shipper.name}
          </option>
        ))}
      </select>
      {draft.deliveries.map((delivery, i) => (
        <fieldset key={i}>
          <legend>配送 {i + 1}</legend>
          <DeliveryFields
            value={delivery}
            onChange={(changed) => setDeliveries(draft.deliveries.map((d, j) => (j === i ? changed : d)))}
          />
          {draft.deliveries.length > 1 && (
            <button type="button" onClick={() => setDeliveries(draft.deliveries.filter((_, j) => j !== i))}>
              この配送を削除
            </button>
          )}
        </fieldset>
      ))}
      <button type="button" onClick={() => setDeliveries([...draft.deliveries, blankDraft(date)])}>
        配送を追加
      </button>
      <button disabled={create.isPending}>受注を登録</button>
      {create.error && <span role="alert">{errorMessage(create.error)}</span>}
    </form>
  );
}

function DeliveryItem({ delivery }: { delivery: Delivery }) {
  const update = useDeliveryMutation(OrderService.method.updateDelivery);
  // The edits in progress, or undefined when not editing.
  const [draft, setDraft] = useState<DeliveryDraft>();

  if (draft) {
    return (
      <li>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update.mutate({ id: delivery.id, input: toInput(draft) }, { onSuccess: () => setDraft(undefined) });
          }}
        >
          <DeliveryFields value={draft} onChange={setDraft} />
          <button disabled={update.isPending}>保存</button>
          <button
            type="button"
            onClick={() => {
              setDraft(undefined);
              update.reset();
            }}
          >
            やめる
          </button>
          {update.error && (
            <span role="alert">
              {errorMessage(
                update.error,
                `直せるのは「受注」の配送だけです。いまは「${statusLabels[delivery.status]}」です。`,
              )}
            </span>
          )}
        </form>
      </li>
    );
  }

  return (
    <li>
      <DeliverySummary delivery={delivery} />
      <div className="actions">
        {delivery.status === DeliveryStatus.ORDERED && (
          <button type="button" onClick={() => setDraft(toDraft(delivery.input))}>
            編集
          </button>
        )}
        <EventButton delivery={delivery} event={DeliveryEvent.CANCEL} />
      </div>
    </li>
  );
}
