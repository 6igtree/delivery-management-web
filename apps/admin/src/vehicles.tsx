import { useQuery } from "@connectrpc/connect-query";
import { VehicleService } from "api/admin/v1/master_pb";
import { MasterList } from "./master-list";

export function VehiclesPage() {
  const types = useQuery(VehicleService.method.listVehicleTypes);
  const vehicles = useQuery(VehicleService.method.listVehicles);
  return (
    <div className="legacy">
      <h1>車両と車種</h1>
      <h2>車種</h2>
      <MasterList
        rows={types.data?.vehicleTypes}
        error={types.error}
        create={VehicleService.method.createVehicleType}
        toCreate={({ name }) => ({ name })}
        update={VehicleService.method.updateVehicleType}
        toUpdate={({ id, name }) => ({ vehicleType: { id, name } })}
      />
      <h2>車両</h2>
      {types.data?.vehicleTypes.length === 0 && <p>先に車種を追加してください。</p>}
      <MasterList
        rows={vehicles.data?.vehicles}
        error={vehicles.error}
        vehicleTypes={types.data?.vehicleTypes ?? []}
        create={VehicleService.method.createVehicle}
        toCreate={({ name, vehicleTypeId }) => ({ name, vehicleTypeId })}
        update={VehicleService.method.updateVehicle}
        toUpdate={(vehicle) => ({ vehicle })}
      />
    </div>
  );
}
