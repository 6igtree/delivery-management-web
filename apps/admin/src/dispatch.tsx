import { useState } from "react";
import { useQuery } from "@connectrpc/connect-query";
import { useIsMutating } from "@tanstack/react-query";
import { DriverService, ShipperService, VehicleService, type Driver, type Vehicle } from "api/admin/v1/master_pb";
import { DeliveryEvent, DeliveryStatus, OrderService, TripService, type Delivery, type Trip } from "api/admin/v1/order_pb";
import { DatePicker, useDate } from "./date";
import { DeliverySummary, errorMessage, EventButton, nameOf, useDeliveryMutation } from "./deliveries";

type Stop = { delivery: Delivery; shipper: string };

const statusEvents = [DeliveryEvent.LOAD, DeliveryEvent.COMPLETE, DeliveryEvent.ABSENT] as const;

// SetTripDeliveries replaces the whole list, so a second change sent before the first lands would undo it.
const setTripKey = ["setTripDeliveries"];

function useSetTripDeliveries() {
  const set = useDeliveryMutation(TripService.method.setTripDeliveries, setTripKey);
  const busy = useIsMutating({ mutationKey: setTripKey }) > 0;
  return [set, busy] as const;
}

export function DispatchPage() {
  const date = useDate();
  const trips = useQuery(TripService.method.listTrips, { date });
  const orders = useQuery(OrderService.method.listOrders, { date });
  const shippers = useQuery(ShipperService.method.listShippers).data?.shippers ?? [];
  const vehicles = useQuery(VehicleService.method.listVehicles).data?.vehicles ?? [];
  const vehicleTypes = useQuery(VehicleService.method.listVehicleTypes).data?.vehicleTypes ?? [];
  const drivers = useQuery(DriverService.method.listDrivers).data?.drivers ?? [];

  const vehicleLabel = (vehicle: Vehicle) => `${vehicle.name}（${nameOf(vehicleTypes, vehicle.vehicleTypeId)}）`;
  const tripLabel = (trip: Trip) => {
    const vehicle = vehicles.find(({ id }) => id === trip.vehicleId);
    return `${vehicle ? vehicleLabel(vehicle) : ""}・${nameOf(drivers, trip.driverId)}`;
  };
  const stops = new Map(
    (orders.data?.orders ?? []).flatMap((order) =>
      order.deliveries.map((delivery) => [delivery.id, { delivery, shipper: nameOf(shippers, order.shipperId) }] as const),
    ),
  );
  const unassigned = [...stops.values()].filter(
    ({ delivery }) => delivery.status === DeliveryStatus.ORDERED && delivery.input?.date === date,
  );
  const error = trips.error ?? orders.error;

  return (
    <main className="wide">
      <h1>配車</h1>
      <DatePicker date={date} />
      <h2>運行</h2>
      <TripForm date={date} vehicles={vehicles} drivers={drivers} vehicleLabel={vehicleLabel} />
      {error ? (
        <p role="alert">一覧を読み込めませんでした。{errorMessage(error)}</p>
      ) : trips.data === undefined || orders.data === undefined ? (
        <p>読み込み中…</p>
      ) : (
        <>
          {trips.data.trips.length === 0 ? (
            <p>この日の運行はまだありません。</p>
          ) : (
            <ul>
              {trips.data.trips.map((trip) => (
                <li key={trip.id}>
                  <h3>{tripLabel(trip)}</h3>
                  {trip.deliveryIds.length === 0 ? (
                    <p>配送はまだ入っていません。</p>
                  ) : (
                    <ol>
                      {trip.deliveryIds.map((id, index) => {
                        const stop = stops.get(id);
                        return stop ? (
                          <TripStop key={id} trip={trip} index={index} stop={stop} />
                        ) : (
                          <li key={id}>読み込み中…</li>
                        );
                      })}
                    </ol>
                  )}
                </li>
              ))}
            </ul>
          )}
          <h2>運行に入っていない配送</h2>
          {unassigned.length === 0 ? (
            <p>ありません。</p>
          ) : (
            <ul>
              {unassigned.map((stop) => (
                <UnassignedStop key={stop.delivery.id} stop={stop} trips={trips.data.trips} tripLabel={tripLabel} />
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}

function TripForm({
  date,
  vehicles,
  drivers,
  vehicleLabel,
}: {
  date: string;
  vehicles: Vehicle[];
  drivers: Driver[];
  vehicleLabel: (vehicle: Vehicle) => string;
}) {
  const create = useDeliveryMutation(TripService.method.createTrip);
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        create.mutate(
          { date, vehicleId, driverId },
          {
            onSuccess: () => {
              setVehicleId("");
              setDriverId("");
            },
          },
        );
      }}
    >
      <select aria-label="車両" required value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
        <option value="" disabled>
          車両を選ぶ
        </option>
        {vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicleLabel(vehicle)}
          </option>
        ))}
      </select>
      <select aria-label="ドライバー" required value={driverId} onChange={(e) => setDriverId(e.target.value)}>
        <option value="" disabled>
          ドライバーを選ぶ
        </option>
        {drivers.map((driver) => (
          <option key={driver.id} value={driver.id}>
            {driver.name}
          </option>
        ))}
      </select>
      <button disabled={create.isPending}>運行を作る</button>
      {create.error && <span role="alert">{errorMessage(create.error)}</span>}
    </form>
  );
}

function TripStop({ trip, index, stop }: { trip: Trip; index: number; stop: Stop }) {
  const [set, busy] = useSetTripDeliveries();
  const ids = trip.deliveryIds;
  const send = (deliveryIds: string[]) => set.mutate({ tripId: trip.id, deliveryIds });
  const swapWith = (other: number) =>
    send(ids.map((id, i) => (i === index ? ids[other] : i === other ? ids[index] : id)));

  return (
    <li>
      <div>{stop.shipper}</div>
      <DeliverySummary delivery={stop.delivery} />
      <div className="actions">
        <button type="button" aria-label="ひとつ前へ" disabled={busy || index === 0} onClick={() => swapWith(index - 1)}>
          ↑
        </button>
        <button
          type="button"
          aria-label="ひとつ後ろへ"
          disabled={busy || index === ids.length - 1}
          onClick={() => swapWith(index + 1)}
        >
          ↓
        </button>
        <button type="button" disabled={busy} onClick={() => send(ids.filter((id) => id !== stop.delivery.id))}>
          外す
        </button>
        {set.error && <span role="alert">{errorMessage(set.error, "この配送はいまの状態では動かせません。")}</span>}
      </div>
      <div className="actions">
        {statusEvents.map((event) => (
          <EventButton key={event} delivery={stop.delivery} event={event} />
        ))}
      </div>
    </li>
  );
}

function UnassignedStop({
  stop,
  trips,
  tripLabel,
}: {
  stop: Stop;
  trips: Trip[];
  tripLabel: (trip: Trip) => string;
}) {
  const [set, busy] = useSetTripDeliveries();
  const [tripId, setTripId] = useState("");

  return (
    <li>
      <div>{stop.shipper}</div>
      <DeliverySummary delivery={stop.delivery} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trip = trips.find(({ id }) => id === tripId)!;
          set.mutate({ tripId, deliveryIds: [...trip.deliveryIds, stop.delivery.id] });
        }}
      >
        <select aria-label="運行" required value={tripId} onChange={(e) => setTripId(e.target.value)}>
          <option value="" disabled>
            運行を選ぶ
          </option>
          {trips.map((trip) => (
            <option key={trip.id} value={trip.id}>
              {tripLabel(trip)}
            </option>
          ))}
        </select>
        <button disabled={busy}>運行に入れる</button>
        {set.error && (
          <span role="alert">
            {errorMessage(set.error, "この運行には入れられません。車両の種類が配送に合っているか確かめてください。")}
          </span>
        )}
      </form>
    </li>
  );
}
