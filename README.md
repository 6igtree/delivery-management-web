# delivery-management-web
配送管理と会計基盤の画面（React SPA / Connect RPC）

設計：[delivery-management-api/docs/design.md](https://github.com/6igtree/delivery-management-api/blob/main/docs/design.md)

## 開発

Node 24 と pnpm 12 が要る（mise で入れる）。`pnpm generate` には buf が要る（Homebrew で入れる）。

```sh
pnpm install                  # 依存を入れる
pnpm generate                 # バックエンドの proto から packages/api を作り直す
pnpm --filter admin dev       # 社内用 http://localhost:5173
pnpm --filter driver dev      # ドライバー用 http://localhost:5174
pnpm typecheck && pnpm build  # 型チェックとビルド
```

社内用の画面は `VITE_API_URL` の API につなぐ。指定がなければ `http://localhost:8080`。
