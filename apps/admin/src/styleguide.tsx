import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EllipsisIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Screen } from "@/app-frame";
import { glyphs, Status, type GlyphName } from "@/components/status-glyph";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Command, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Dev only. Mirrors the sections of the style tile with the real
// components, to compare the two side by side.
export function StyleguidePage() {
  return (
    <Screen date={<DateSwitcher />} actions={<TopBarActions />}>
      <div className="mx-auto max-w-[1200px] px-8 pt-6 pb-16">
        <Tokens />
        <Buttons />
        <Inputs />
        <Statuses />
        <Rows />
        <Overlays />
      </div>
    </Screen>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t py-10">
      <h2 className="flex gap-2 text-12 font-medium text-gray-700">
        <span className="num text-gray-400">{n}</span>
        {title}
      </h2>
      <div className="grid min-w-0 gap-8">{children}</div>
    </section>
  );
}

function Sub({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`grid content-start gap-3 ${className ?? ""}`}>
      <div className="text-11 font-medium text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}

const typeSteps = [
  { name: "画面名", spec: "20 / 28 · 600", className: "text-20 font-semibold tracking-tight", sample: "配車" },
  { name: "見出し", spec: "16 / 24 · 600", className: "text-16 font-semibold", sample: "1号車（4t）山田 太郎" },
  { name: "強め", spec: "14 / 20 · 500", className: "text-14 font-medium", sample: "この配送をキャンセルしますか？" },
  { name: "本文", spec: "13 / 20 · 400", className: "text-13", sample: "岡山市北区から倉敷市へ、冷蔵食品 12 ケース" },
  {
    name: "補足",
    spec: "12 / 16 · 400",
    className: "text-12 text-muted-foreground",
    sample: "時間指定 10:00〜12:00・荷主 山陽食品",
  },
  {
    name: "ラベル",
    spec: "11 / 16 · 500",
    className: "text-11 font-medium text-muted-foreground",
    sample: "状態　重さ　時間帯",
  },
];

const spaces = [
  ["0-5", "w-0.5", 2],
  ["1", "w-1", 4],
  ["1-5", "w-1.5", 6],
  ["2", "w-2", 8],
  ["3", "w-3", 12],
  ["4", "w-4", 16],
  ["5", "w-5", 20],
  ["6", "w-6", 24],
  ["8", "w-8", 32],
  ["10", "w-10", 40],
  ["12", "w-12", 48],
  ["16", "w-16", 64],
] as const;

const grays = [
  ["0", "bg-gray-0", "#ffffff"],
  ["25", "bg-gray-25", "#fbfbfc"],
  ["50", "bg-gray-50", "#f6f6f8"],
  ["100", "bg-gray-100", "#efeff2"],
  ["150", "bg-gray-150", "#e7e7eb"],
  ["200", "bg-gray-200", "#dcdce1"],
  ["300", "bg-gray-300", "#c6c6cd"],
  ["400", "bg-gray-400", "#9d9da7"],
  ["500", "bg-gray-500", "#7a7a85"],
  ["600", "bg-gray-600", "#5d5d67"],
  ["700", "bg-gray-700", "#43434b"],
  ["800", "bg-gray-800", "#2b2b31"],
  ["900", "bg-gray-900", "#1a1a1e"],
] as const;

const accents = [
  ["差し色", "bg-primary", "#5a5fd0"],
  ["差し色・重ねる", "bg-primary-hover", "#4d52c2"],
  ["差し色・選択中", "bg-selected", "#f0f0fc"],
  ["対応が必要", "bg-attn", "#d2491f"],
  ["対応・重ねる", "bg-attn-hover", "#bd3f18"],
  ["対応・下地", "bg-attn-soft", "#fdf1ec"],
] as const;

function Swatches({ items, columns }: { items: readonly (readonly [string, string, string])[]; columns: string }) {
  return (
    <div className={`grid overflow-hidden rounded-lg border ${columns}`}>
      {items.map(([name, className, hex]) => (
        <div key={name} className="grid grid-rows-[40px_auto] [&+&]:border-l">
          <i className={`border-b ${className}`} />
          <div className="grid gap-0.5 p-2 text-11">
            <b className="font-medium text-gray-700">{name}</b>
            <span className="font-num text-gray-400">{hex}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Demo({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-12 text-muted-foreground">
      <i className={`h-8 w-12 shrink-0 bg-background ${className}`} />
      {children}
    </div>
  );
}

function Tokens() {
  return (
    <Section n="01" title="決まりの一覧">
      <Sub label="文字">
        <div className="grid grid-cols-[96px_1fr_160px] border-t [&>*]:flex [&>*]:min-h-12 [&>*]:items-center [&>*]:border-b [&>*]:py-3">
          {typeSteps.map((step) => (
            <Row3 key={step.name} name={step.name} spec={step.spec}>
              <span className={step.className}>{step.sample}</span>
            </Row3>
          ))}
          <Row3 name="数字" spec="24 / 32 · 500 · 等幅">
            <span className="num text-24 font-medium tracking-tight">
              3,450 <span className="text-gray-400">/ 4,000 kg</span>
            </span>
          </Row3>
        </div>
      </Sub>
      <div className="grid grid-cols-3 gap-8">
        <Sub label="余白">
          <div className="grid gap-1">
            {spaces.map(([name, width, px]) => (
              <div
                key={name}
                className="grid grid-cols-[56px_40px_1fr] items-center gap-3 text-11 text-muted-foreground"
              >
                <span>--sp-{name}</span>
                <span className="num">{px}</span>
                <i className={`h-2 rounded-sm bg-gray-200 ${width}`} />
              </div>
            ))}
          </div>
        </Sub>
        <Sub label="角丸・罫線">
          <Demo className="rounded-sm border border-input">4 · 札・鍵盤・選択肢</Demo>
          <Demo className="rounded-md border border-input">6 · ボタン・入力</Demo>
          <Demo className="rounded-lg border border-input">8 · 枠・通知・確認</Demo>
          <Demo className="rounded-md border">1px gray-150 · 区切り</Demo>
          <Demo className="rounded-md border border-input">1px gray-200 · 入力の枠</Demo>
          <Demo className="rounded-md border border-ring ring-3 ring-ring/24">選択中の輪 · 差し色 24%</Demo>
        </Sub>
        <Sub label="影（重なるものだけ）">
          <Demo className="rounded-md border border-input shadow-control">部品 · 副ボタン</Demo>
          <Demo className="rounded-lg shadow-pop">浮く · 一覧・通知</Demo>
          <Demo className="rounded-lg shadow-modal">前面 · 確認</Demo>
        </Sub>
      </div>
      <Sub label="灰色">
        <Swatches items={grays} columns="grid-cols-13" />
      </Sub>
      <Sub label="差し色と「対応が必要」">
        <Swatches items={accents} columns="grid-cols-6" />
      </Sub>
    </Section>
  );
}

function Row3({ name, spec, children }: { name: string; spec: string; children: ReactNode }) {
  return (
    <>
      <div className="text-12 text-muted-foreground">{name}</div>
      <div>{children}</div>
      <div className="num justify-end text-11 text-muted-foreground">{spec}</div>
    </>
  );
}

function Buttons() {
  return (
    <Section n="02" title="ボタン">
      <Sub label="種類">
        <div className="flex flex-wrap items-center gap-6">
          <Button>
            <PlusIcon />
            運行を作る<Kbd>C</Kbd>
          </Button>
          <Button variant="secondary">
            配車する<Kbd>A</Kbd>
          </Button>
          <Button variant="ghost">並べ替え</Button>
          <Button variant="destructive">キャンセルする</Button>
          <Button variant="secondary" disabled>
            配車する<Kbd>A</Kbd>
          </Button>
          <Button variant="secondary" size="icon" aria-label="その他">
            <EllipsisIcon />
          </Button>
        </div>
      </Sub>
      <Sub label="通常・重ねたとき・押したとき">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex gap-2">
            <Button>運行を作る</Button>
            <Button className="bg-primary-hover">運行を作る</Button>
            <Button className="bg-primary-press">運行を作る</Button>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary">配車する</Button>
            <Button variant="secondary" className="bg-muted">
              配車する
            </Button>
            <Button variant="secondary" className="bg-accent">
              配車する
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost">並べ替え</Button>
            <Button variant="ghost" className="bg-muted text-foreground">
              並べ替え
            </Button>
            <Button variant="ghost" className="bg-accent">
              並べ替え
            </Button>
          </div>
        </div>
      </Sub>
      <Sub label="小・キーボードの手がかり">
        <div className="flex flex-wrap items-center gap-6 text-muted-foreground">
          <Button variant="secondary" size="sm">
            絞り込み<Kbd>F</Kbd>
          </Button>
          <Button variant="ghost" size="sm">
            <ChevronLeftIcon />
            前の日
          </Button>
          <Hint keys={["⌘", "K"]}>操作を探す</Hint>
          <Hint keys={["J", "K"]}>行を移る</Hint>
          <Hint keys={["X"]}>選ぶ</Hint>
          <Hint keys={["⌘", "↵"]}>確定</Hint>
        </div>
      </Sub>
    </Section>
  );
}

function Hint({ keys, children }: { keys: string[]; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <KbdGroup>
        {keys.map((key) => (
          <Kbd key={key}>{key}</Kbd>
        ))}
      </KbdGroup>
      {children}
    </span>
  );
}

function Field({ label, help, children }: { label: string; help?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid w-60 gap-1.5">
      <label className="text-12 font-medium text-gray-700">{label}</label>
      {children}
      {help}
    </div>
  );
}

const vehicles = [
  { label: "1号車（4t）", value: "1" },
  { label: "2号車（2t）", value: "2" },
];

function Inputs() {
  return (
    <Section n="03" title="入力">
      <div className="flex flex-wrap items-start gap-6">
        <Field label="荷主">
          <Input defaultValue="山陽食品" />
        </Field>
        <Field label="検索">
          <InputGroup className="bg-subtle">
            <InputGroupInput placeholder="届け先・荷主・伝票番号" />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <Kbd>/</Kbd>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field label="車両">
          <Select items={vehicles} defaultValue="1">
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {vehicles.map((vehicle) => (
                <SelectItem key={vehicle.value} value={vehicle.value}>
                  {vehicle.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="配送日">
          <Popover>
            <PopoverTrigger
              render={
                <Button variant="secondary" size="lg" className="justify-start pl-3 font-normal shadow-none">
                  <CalendarIcon className="size-3.5 text-gray-400" />
                  <span className="num">2026/12/11（金）</span>
                </Button>
              }
            />
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar mode="single" defaultMonth={new Date(2026, 11)} selected={new Date(2026, 11, 11)} />
            </PopoverContent>
          </Popover>
        </Field>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Field label="届け先">
          <Input defaultValue="倉敷市阿知 2-14" className="border-ring ring-3 ring-ring/24" />
        </Field>
        <Field
          label="重さ"
          help={
            <Status status="ATTENTION" className="text-12 font-normal">
              積載の上限 4,000 kg を超えています
            </Status>
          }
        >
          <InputGroup>
            <InputGroupInput defaultValue="4,300" aria-invalid className="num" />
            <InputGroupAddon align="inline-end">kg</InputGroupAddon>
          </InputGroup>
        </Field>
        <Field label="時間指定" help={<p className="text-12 text-muted-foreground">空欄なら終日</p>}>
          <Input placeholder="10:00〜12:00" />
        </Field>
      </div>
    </Section>
  );
}

const deliveryStatuses = Object.keys(glyphs).filter((name) => name !== "ATTENTION") as GlyphName[];

function Statuses() {
  return (
    <Section n="04" title="状態の表し方">
      <div className="flex flex-wrap items-start gap-16">
        <div className="grid content-start gap-6">
          <Sub label="配送の状態">
            <div className="flex gap-6">
              {deliveryStatuses.map((status) => (
                <Status key={status} status={status} />
              ))}
            </div>
          </Sub>
          <Sub label="対応が必要">
            <div className="flex gap-6">
              <Status status="ATTENTION">
                遅れ <span className="num">25</span> 分
              </Status>
              <Status status="ATTENTION">時間指定に間に合わない</Status>
              <Status status="ATTENTION">
                積みすぎ <span className="num">4,300 / 4,000</span> kg
              </Status>
            </div>
          </Sub>
        </div>
        <Sub label="状態を変える（S）">
          <Command className="w-58 shadow-pop" defaultValue="IN_TRANSIT">
            <CommandInput placeholder="状態を変える…" />
            <CommandList>
              {deliveryStatuses.map((status, i) => (
                <CommandItem key={status} value={status} data-checked={status === "IN_TRANSIT"}>
                  <Status status={status} className="flex-1 text-foreground" />
                  <CommandShortcut>{i + 1}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </Sub>
      </div>
    </Section>
  );
}

const deliveries: {
  seq: number;
  window: string;
  from: string;
  to: string;
  shipper: string;
  cargo: string;
  kg: string;
  status: GlyphName;
  attention?: string;
  late?: boolean;
  done?: boolean;
  selected?: boolean;
}[] = [
  {
    seq: 1,
    window: "08:00–10:00",
    from: "岡山市北区",
    to: "倉敷市",
    shipper: "山陽食品",
    cargo: "冷蔵食品 12ケース",
    kg: "480",
    status: "ASSIGNED",
  },
  {
    seq: 2,
    window: "07:00–08:00",
    from: "岡山市南区",
    to: "玉野市",
    shipper: "瀬戸内物産",
    cargo: "日用品 30箱",
    kg: "620",
    status: "COMPLETED",
    done: true,
  },
  {
    seq: 3,
    window: "10:00–12:00",
    from: "総社市",
    to: "岡山市中区",
    shipper: "吉備製材",
    cargo: "木材 2束",
    kg: "1,150",
    status: "IN_TRANSIT",
    attention: "遅れ 25 分",
  },
  {
    seq: 4,
    window: "12:00–14:00",
    from: "倉敷市",
    to: "早島町",
    shipper: "備前電機",
    cargo: "家電 4台",
    kg: "210",
    status: "ABSENT",
  },
  {
    seq: 5,
    window: "14:00–15:00",
    from: "岡山市東区",
    to: "赤磐市",
    shipper: "山陽食品",
    cargo: "飲料 40ケース",
    kg: "800",
    status: "ASSIGNED",
    attention: "時間指定に間に合わない",
    late: true,
  },
  {
    seq: 6,
    window: "15:00–17:00",
    from: "岡山市北区",
    to: "津山市",
    shipper: "中国紙工",
    cargo: "紙製品 18箱",
    kg: "190",
    status: "ORDERED",
    selected: true,
  },
];

function Rows() {
  return (
    <Section n="05" title="表の行">
      <div className="overflow-hidden rounded-lg border">
        <Table className="table-fixed">
          <colgroup>
            <col className="w-14" />
            <col className="w-28" />
            <col />
            <col className="w-28" />
            <col className="w-36" />
            <col className="w-22" />
            <col className="w-66" />
            <col className="w-12" />
          </colgroup>
          <TableHeader>
            <TableRow>
              <TableHead>順番</TableHead>
              <TableHead>時間帯</TableHead>
              <TableHead>集荷先 → 届け先</TableHead>
              <TableHead>荷主</TableHead>
              <TableHead>荷物</TableHead>
              <TableHead className="text-right">重さ</TableHead>
              <TableHead>状態</TableHead>
              <TableHead>
                <span className="sr-only">操作</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deliveries.map((d) => (
              <TableRow
                key={d.seq}
                data-state={d.selected ? "selected" : undefined}
                className={`group ${d.done ? "text-gray-400" : ""}`}
              >
                <TableCell className={d.done ? "num" : "num text-muted-foreground"}>{d.seq}</TableCell>
                <TableCell className={d.late ? "num text-attn" : "num"}>{d.window}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-1.5">
                    {d.from}
                    <ArrowRightIcon className="size-3.5 text-gray-400" />
                    {d.to}
                  </span>
                </TableCell>
                <TableCell>{d.shipper}</TableCell>
                <TableCell>{d.cargo}</TableCell>
                <TableCell className="num text-right">{d.kg} kg</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Status status={d.status} className={d.done ? "text-gray-400" : undefined} />
                    {d.attention && <Status status="ATTENTION">{d.attention}</Status>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <RowMenu />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex h-12 items-center gap-2 border-t bg-subtle pr-2 pl-4">
          <span className="font-medium">1 件を選択中</span>
          <span className="num text-muted-foreground">190 kg</span>
          <span className="flex-1" />
          <Button variant="ghost" size="sm">
            状態<Kbd>S</Kbd>
          </Button>
          <Button variant="ghost" size="sm">
            便に入れる<Kbd>A</Kbd>
          </Button>
          <Button variant="ghost" size="sm">
            キャンセル
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>⌫</Kbd>
            </KbdGroup>
          </Button>
        </div>
      </div>
    </Section>
  );
}

function RowMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="その他"
            className="invisible text-gray-400 group-hover:visible group-data-[state=selected]:visible aria-expanded:visible"
          />
        }
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem>
          状態を変える<DropdownMenuShortcut>S</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          便に入れる<DropdownMenuShortcut>A</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          キャンセルする<DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Overlays() {
  return (
    <Section n="08" title="通知・確認">
      <div className="flex flex-wrap items-center gap-6">
        <Button
          variant="secondary"
          onClick={() =>
            toast.success("1号車に 3 件を配車しました", { action: { label: "元に戻す", onClick: () => {} } })
          }
        >
          通知を出す
        </Button>
        <Button variant="secondary" onClick={() => toast.error("読み込めませんでした")}>
          失敗の通知を出す
        </Button>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="destructive" />}>キャンセルする</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>この配送をキャンセルしますか？</AlertDialogTitle>
            </AlertDialogHeader>
            <div className="flex items-center gap-2 rounded-md border bg-subtle px-3 py-2 text-gray-700">
              <span className="num text-muted-foreground">6</span>岡山市北区 → 津山市
              <span className="text-muted-foreground">中国紙工</span>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>
                戻る<Kbd>Esc</Kbd>
              </AlertDialogCancel>
              <AlertDialogAction variant="destructive">
                キャンセルする
                <KbdGroup>
                  <Kbd>⌘</Kbd>
                  <Kbd>↵</Kbd>
                </KbdGroup>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="検索" />}>
            <SearchIcon />
          </TooltipTrigger>
          <TooltipContent>
            検索<Kbd>/</Kbd>
          </TooltipContent>
        </Tooltip>
      </div>
    </Section>
  );
}

function DateSwitcher() {
  return (
    <div className="flex items-center gap-0.5">
      <Button variant="ghost" size="icon-sm" aria-label="前の日">
        <ChevronLeftIcon />
      </Button>
      <span className="num px-1.5 font-medium">12月11日（金）</span>
      <Button variant="ghost" size="icon-sm" aria-label="次の日">
        <ChevronRightIcon />
      </Button>
      <Button variant="ghost" size="sm">
        今日<Kbd>T</Kbd>
      </Button>
    </div>
  );
}

function TopBarActions() {
  return (
    <>
      <Button variant="ghost" size="icon" aria-label="検索">
        <SearchIcon />
      </Button>
      <Button>
        <PlusIcon />
        運行を作る<Kbd>C</Kbd>
      </Button>
    </>
  );
}
