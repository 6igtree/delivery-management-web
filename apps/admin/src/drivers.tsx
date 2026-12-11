import { useQuery } from "@connectrpc/connect-query";
import { DriverService } from "api/admin/v1/master_pb";
import { MasterList } from "./master-list";

export function DriversPage() {
  const list = useQuery(DriverService.method.listDrivers);
  return (
    <div className="legacy">
      <h1>ドライバー</h1>
      <MasterList
        rows={list.data?.drivers}
        error={list.error}
        create={DriverService.method.createDriver}
        toCreate={({ name }) => ({ name })}
        update={DriverService.method.updateDriver}
        toUpdate={({ id, name }) => ({ driver: { id, name } })}
      />
    </div>
  );
}
