import { useState } from "react";
import type { DescMessage, DescMethodUnary, MessageInitShape } from "@bufbuild/protobuf";
import { Code, type ConnectError } from "@connectrpc/connect";
import { createConnectQueryKey, useMutation } from "@connectrpc/connect-query";
import { useQueryClient } from "@tanstack/react-query";
import type { VehicleType } from "api/admin/v1/master_pb";

type Draft = { name: string; vehicleTypeId?: string };
type Row = Draft & { id: string };

const errorMessages: Partial<Record<Code, string>> = {
  [Code.AlreadyExists]: "同じ名前がすでに登録されています。",
  [Code.InvalidArgument]: "入力に不備があります。空の欄がないか確かめてください。",
};

function errorMessage(error: ConnectError) {
  return errorMessages[error.code] ?? error.message;
}

export function MasterList<C extends DescMessage, U extends DescMessage>({
  rows,
  error,
  vehicleTypes,
  create,
  toCreate,
  update,
  toUpdate,
}: {
  rows: Row[] | undefined;
  error: ConnectError | null;
  vehicleTypes?: VehicleType[];
  create: DescMethodUnary<C, DescMessage>;
  toCreate: (draft: Draft) => MessageInitShape<C>;
  update: DescMethodUnary<U, DescMessage>;
  toUpdate: (row: Row) => MessageInitShape<U>;
}) {
  return (
    <>
      <EntryForm
        method={create}
        request={toCreate}
        saved={{ name: "", vehicleTypeId: "" }}
        vehicleTypes={vehicleTypes}
        submit="追加"
      />
      {error ? (
        <p role="alert">一覧を読み込めませんでした。{errorMessage(error)}</p>
      ) : rows === undefined ? (
        <p>読み込み中…</p>
      ) : rows.length === 0 ? (
        <p>まだ登録がありません。</p>
      ) : (
        <ul>
          {rows.map(({ id, name, vehicleTypeId }) => (
            <li key={id}>
              <EntryForm
                method={update}
                request={(draft) => toUpdate({ id, ...draft })}
                saved={{ name, vehicleTypeId }}
                vehicleTypes={vehicleTypes}
                submit="保存"
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function EntryForm<I extends DescMessage>({
  method,
  request,
  saved,
  vehicleTypes,
  submit,
}: {
  method: DescMethodUnary<I, DescMessage>;
  request: (draft: Draft) => MessageInitShape<I>;
  saved: Draft;
  vehicleTypes?: VehicleType[];
  submit: string;
}) {
  const queryClient = useQueryClient();
  // Unsaved edits. Cleared once the refreshed list holds them.
  const [draft, setDraft] = useState<Draft>();
  const save = useMutation(method, {
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: createConnectQueryKey({ schema: method.parent, cardinality: undefined }),
      });
      setDraft(undefined);
    },
  });

  const value = draft ?? saved;
  const changed = value.name !== saved.name || value.vehicleTypeId !== saved.vehicleTypeId;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(request(value));
      }}
    >
      <input
        aria-label="名前"
        placeholder="名前"
        required
        value={value.name}
        onChange={(e) => setDraft({ ...value, name: e.target.value })}
      />
      {vehicleTypes && (
        <select
          aria-label="車種"
          required
          value={value.vehicleTypeId}
          onChange={(e) => setDraft({ ...value, vehicleTypeId: e.target.value })}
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
      )}
      <button disabled={!changed || save.isPending}>{submit}</button>
      {save.error && <span role="alert">{errorMessage(save.error)}</span>}
    </form>
  );
}
