import { useQuery } from "@connectrpc/connect-query";
import { ShipperService } from "api/admin/v1/master_pb";
import { MasterList } from "./master-list";

export function ShippersPage() {
  const list = useQuery(ShipperService.method.listShippers);
  return (
    <div className="legacy">
      <h1>荷主</h1>
      <MasterList
        rows={list.data?.shippers}
        error={list.error}
        create={ShipperService.method.createShipper}
        toCreate={({ name }) => ({ name })}
        update={ShipperService.method.updateShipper}
        toUpdate={({ id, name }) => ({ shipper: { id, name } })}
      />
    </div>
  );
}
