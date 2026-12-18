import { Client } from "pg";
import * as fs from "fs";
import * as path from "path";
import { COMMODITIES } from "../lib/data/bi-commodities";
import { BI_REGIONS } from "../lib/data/bi-regions";
import { getDatabaseConfigError } from "../lib/db/client";

// Load .env.local manually for DATABASE_URL and LABALOKAL_DEMO_EMAIL
const envPath = path.resolve(__dirname, "../.env.local");
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if ((key === "DATABASE_URL" || key === "LABALOKAL_DEMO_EMAIL") && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

const connectionString = process.env.DATABASE_URL;
const configError = getDatabaseConfigError(connectionString);
if (configError) {
  console.error(`❌ ${configError}`);
  process.exit(1);
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

const BUSINESS_ID = "00000000-0000-0000-0000-000000000001";
const CUSTOM_INGREDIENTS = [
  { id: "w_demo_bumbu_madu", name: "Madu dan bumbu bakar", normal: "madu dan bumbu bakar", unit: "pcs", price: 2500 },
  { id: "w_demo_ikan_lele", name: "Ikan lele", normal: "ikan lele", unit: "pcs", price: 7200 },
  { id: "w_demo_mie_sawi", name: "Mie instan dan sayur sawi", normal: "mie instan dan sayur sawi", unit: "pcs", price: 3800 },
] as const;
const CUSTOM_PRICE = new Map<string, number>(CUSTOM_INGREDIENTS.map((item) => [item.id, item.price]));
const CUSTOM_RUNTIME_ID = new Map<string, string>();

const MENUS = [
  {
    id: "00000000-0000-0000-0000-000000000101",
    slug: "ayam-geprek",
    name: "Ayam Geprek Sambal Korek",
    sell_price: 18000,
    batch_yield: 8,
    weekly_volume: 150,
    recipe: [
      { commodity_id: "Daging Ayam Ras Segar", batch_qty: 2.0, note: "Ayam potong segar" },
      { commodity_id: "Beras Kualitas Medium I", batch_qty: 1.0, note: "Beras nasi pulen" },
      { commodity_id: "Cabai Rawit Hijau", batch_qty: 0.12, note: "Cabai sambal korek" },
      { commodity_id: "Bawang Merah Ukuran Sedang", batch_qty: 0.08, note: "Bumbu sambal" },
      { commodity_id: "Minyak Goreng Curah", batch_qty: 0.24, note: "Minyak goreng deep-fry" },
    ],
    fixed_costs: [
      { label: "Gas, Kertas Pembungkus & Plastik", amount: 1495, is_estimated: true },
    ],
  },
  {
    id: "00000000-0000-0000-0000-000000000102",
    slug: "ayam-bakar-madu",
    name: "Ayam Bakar Madu",
    sell_price: 20000,
    batch_yield: 8,
    weekly_volume: 80,
    recipe: [
      { commodity_id: "Daging Ayam Ras Segar", batch_qty: 2.0, note: "Ayam marinasi madu" },
      { commodity_id: "Beras Kualitas Medium I", batch_qty: 1.0, note: "Nasi pulen" },
      { commodity_id: "Minyak Goreng Curah", batch_qty: 0.16, note: "Minyak oles bakar" },
      { commodity_id: "Bawang Merah Ukuran Sedang", batch_qty: 0.08, note: "Bumbu ungkep" },
      { commodity_id: "w_demo_bumbu_madu", batch_qty: 8, note: "ASUMSI: 1 paket per porsi menjaga modal demo Rp2.500. Ganti dengan takaran dari nota asli." },
    ],
    fixed_costs: [],
  },
  {
    id: "00000000-0000-0000-0000-000000000103",
    slug: "nasi-goreng",
    name: "Nasi Goreng Spesial",
    sell_price: 15000,
    batch_yield: 8,
    weekly_volume: 110,
    recipe: [
      { commodity_id: "Beras Kualitas Medium I", batch_qty: 1.2, note: "Nasi pera" },
      { commodity_id: "Telur Ayam Ras Segar", batch_qty: 0.8, note: "Telur orak arik & ceplok" },
      { commodity_id: "Bawang Merah Ukuran Sedang", batch_qty: 0.08, note: "Bumbu tumis" },
      { commodity_id: "Minyak Goreng Curah", batch_qty: 0.2, note: "Minyak tumis" },
    ],
    fixed_costs: [
      { label: "Gas & Bumbu Racik", amount: 1100, is_estimated: true },
    ],
  },
  {
    id: "00000000-0000-0000-0000-000000000104",
    slug: "pecel-lele",
    name: "Pecel Lele Goreng Crispy",
    sell_price: 16000,
    batch_yield: 8,
    weekly_volume: 95,
    recipe: [
      { commodity_id: "Beras Kualitas Medium I", batch_qty: 1.0, note: "Nasi putih" },
      { commodity_id: "Minyak Goreng Curah", batch_qty: 0.3, note: "Minyak goreng lele" },
      { commodity_id: "Cabai Rawit Hijau", batch_qty: 0.1, note: "Sambal terasi" },
      { commodity_id: "w_demo_ikan_lele", batch_qty: 8, note: "ASUMSI: 1 ekor per porsi menjaga modal demo Rp7.200. Ganti dengan harga nota asli." },
    ],
    fixed_costs: [
      { label: "Gas, Tepung & Lalapan", amount: 1200, is_estimated: true },
    ],
  },
  {
    id: "00000000-0000-0000-0000-000000000105",
    slug: "mie-dok-dok",
    name: "Mie Dok-Dok Pedas",
    sell_price: 13000,
    batch_yield: 6,
    weekly_volume: 130,
    recipe: [
      { commodity_id: "Telur Ayam Ras Segar", batch_qty: 0.5, note: "Telur kuah" },
      { commodity_id: "Cabai Rawit Hijau", batch_qty: 0.06, note: "Cabai iris" },
      { commodity_id: "Bawang Merah Ukuran Sedang", batch_qty: 0.04, note: "Bawang kuah" },
      { commodity_id: "w_demo_mie_sawi", batch_qty: 6, note: "ASUMSI: 1 paket per porsi menjaga modal demo Rp3.800. Ganti dengan harga nota asli." },
    ],
    fixed_costs: [
      { label: "Gas & Kuah Bumbu", amount: 800, is_estimated: true },
    ],
  },
  {
    id: "00000000-0000-0000-0000-000000000106",
    slug: "es-teh-jumbo",
    name: "Es Teh Manis Jumbo",
    sell_price: 5000,
    batch_yield: 10,
    weekly_volume: 260,
    recipe: [
      { commodity_id: "Gula Pasir Kualitas Premium", batch_qty: 0.35, note: "Gula seduh" },
    ],
    fixed_costs: [
      { label: "Cup Plastik, Sedotan & Es Batu", amount: 950, is_estimated: true },
    ],
  },
];

async function seedBiRegionPrices(
  regionId: number,
  provinceId: number,
  regencyId: number,
  daysBack: number,
): Promise<number> {
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - daysBack);

  const mmStart = String(start.getMonth() + 1).padStart(2, "0");
  const ddStart = String(start.getDate()).padStart(2, "0");
  const yyyyStart = start.getFullYear();

  const mmEnd = String(today.getMonth() + 1).padStart(2, "0");
  const ddEnd = String(today.getDate()).padStart(2, "0");
  const yyyyEnd = today.getFullYear();

  const params = new URLSearchParams({
    price_type_id: "1",
    comcat_id: "",
    province_id: String(provinceId),
    regency_id: String(regencyId),
    market_id: "",
    tipe_laporan: "1",
    start_date: `${mmStart}/${ddStart}/${yyyyStart}`,
    end_date: `${mmEnd}/${ddEnd}/${yyyyEnd}`,
  });

  const biUrl = `https://www.bi.go.id/hargapangan/WebSite/TabelHarga/GetGridDataDaerah?${params.toString()}`;
  const biRes = await fetch(biUrl, {
    headers: {
      "X-Requested-With": "XMLHttpRequest",
      "User-Agent": "takar-seed/1.0",
    },
  });

  const pricePoints: Array<{ commodity: string; date: string; price: number }> = [];
  if (biRes.ok) {
    const json = await biRes.json();
    const rows = json.data || [];
    for (const row of rows) {
      const name = (row.name || "").trim();
      if (!name) continue;
      for (const [key, val] of Object.entries(row)) {
        if (typeof key === "string" && key.includes("/")) {
          const parts = key.split("/");
          if (parts.length === 3) {
            const iso = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
            const cleanVal = String(val).trim().replace(/,/g, "");
            const num = parseFloat(cleanVal);
            if (!isNaN(num) && num > 0) {
              pricePoints.push({ commodity: name, date: iso, price: num });
            }
          }
        }
      }
    }
  }

  const CHUNK_SIZE = 150;
  for (let i = 0; i < pricePoints.length; i += CHUNK_SIZE) {
    const chunk = pricePoints.slice(i, i + CHUNK_SIZE);
    const valueClauses: string[] = [];
    const values: Array<string | number> = [];
    let pIdx = 1;

    for (const item of chunk) {
      valueClauses.push(`($${pIdx}, $${pIdx + 3}, $${pIdx + 1}, $${pIdx + 2}, 'bi_hargapangan', false)`);
      values.push(item.commodity, item.date, item.price, regionId);
      pIdx += 4;
    }

    const sql = `
      INSERT INTO prices (commodity_id, region_id, date, price, source, is_filled)
      VALUES ${valueClauses.join(", ")}
      ON CONFLICT (commodity_id, region_id, date) WHERE business_id IS NULL
      DO UPDATE SET price = EXCLUDED.price;
    `;
    await client.query(sql, values);
  }
  return pricePoints.length;
}

async function seed() {
  console.log("Menghubungkan ke Supabase PostgreSQL...");
  await client.connect();

  console.log("[1] Menyiapkan Wilayah Kota Semarang & Bank Indonesia...");
  await client.query("ALTER TABLE regions ADD COLUMN IF NOT EXISTS province_name text;");
  const semarang = await client.query<{id:number}>(`
    INSERT INTO regions (bi_province_id, bi_regency_id, name, province_name, level)
    VALUES (14, 35, 'Kota Semarang', 'Jawa Tengah', 'regency')
    ON CONFLICT (bi_province_id, bi_regency_id) DO UPDATE SET name = EXCLUDED.name, province_name = EXCLUDED.province_name returning id;
  `);
  const region = semarang.rows[0].id;
  for (const r of BI_REGIONS) {
    await client.query(
      `INSERT INTO regions (bi_province_id, bi_regency_id, name, province_name, level)
       VALUES ($1, $2, $3, $4, 'regency')
       ON CONFLICT (bi_province_id, bi_regency_id)
       DO UPDATE SET name = EXCLUDED.name, province_name = EXCLUDED.province_name;`,
      [r.provinceId, r.regencyId, r.regencyName, r.provinceName],
    );
  }

  console.log("[2] Menyiapkan Komoditas Bank Indonesia...");
  for (const c of COMMODITIES) {
    await client.query(
      `INSERT INTO commodities (id, name, unit)
       VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, unit = EXCLUDED.unit;`,
      [c.id, c.name, c.unit]
    );
  }

  const existing = await client.query("select owner_id from businesses where id=$1",[BUSINESS_ID]);
  const demoEmail = process.env.LABALOKAL_DEMO_EMAIL?.trim();
  const account = demoEmail ? await client.query("select id from auth.users where lower(email)=lower($1)",[demoEmail]) : null;
  if (demoEmail && !account?.rows[0]?.id) {
    throw new Error(`Akun dengan email ${demoEmail} belum terdaftar di auth.users. Daftarkan dulu melalui /login.`);
  }
  const owner = account ? account.rows[0]?.id : existing.rows[0]?.owner_id;
  if (!owner || (existing.rows[0]?.owner_id && existing.rows[0].owner_id !== owner)) throw new Error("Gunakan LABALOKAL_DEMO_EMAIL dari akun pemilik demo yang terdaftar.");

  // Jika akun demo sudah sempat membuka /dashboard sebelum seed dijalankan,
  // hapus warung placeholder kosong 'Warungku' agar Warung Bu Sri yang dimuat.
  const hasCashTable = (await client.query<{ exists: string | null }>("select to_regclass('public.cash_entries')::text as exists")).rows[0]?.exists !== null;
  if (hasCashTable) {
    await client.query(
      `delete from businesses b
       where b.owner_id = $1 and b.id <> $2 and b.name = 'Warungku'
         and not exists (select 1 from menu_items m where m.business_id = b.id)
         and not exists (select 1 from cash_entries c where c.business_id = b.id)`,
      [owner, BUSINESS_ID],
    );
  } else {
    await client.query(
      `delete from businesses b
       where b.owner_id = $1 and b.id <> $2 and b.name = 'Warungku'
         and not exists (select 1 from menu_items m where m.business_id = b.id)`,
      [owner, BUSINESS_ID],
    );
  }

  console.log("[3] Menyiapkan Warung Bu Sri...");
  await client.query(`
    INSERT INTO businesses (
      id, owner_id, name, region_id, packaging_mode, onboarding_step, onboarding_completed_at
    )
    VALUES ($1,$2,'Warung Bu Sri',$3, 'mixed', 5, now())
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      region_id = EXCLUDED.region_id,
      onboarding_step = 5,
      onboarding_completed_at = coalesce(businesses.onboarding_completed_at, now());
  `,[BUSINESS_ID,owner,region]);

  console.log("[3b] Menyiapkan bahan warung demo (nilai bertanda ASUMSI)...");
  const tanggalJakarta = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  for (const item of CUSTOM_INGREDIENTS) {
    const katalog = await client.query<{ id: string }>(
      `INSERT INTO catalog_items (id, business_id, name, nama_normal, unit, approved)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (business_id, nama_normal) WHERE business_id IS NOT NULL
       DO UPDATE SET name = EXCLUDED.name, unit = EXCLUDED.unit
       RETURNING id`,
      [item.id, BUSINESS_ID, item.name, item.normal, item.unit],
    );
    const bahanId = katalog.rows[0].id;
    CUSTOM_RUNTIME_ID.set(item.id, bahanId);
    await client.query(
      `INSERT INTO prices (commodity_id, region_id, business_id, date, price, source)
       VALUES ($1, $5, $2, $3, $4, 'manual')
       ON CONFLICT (commodity_id, region_id, date, business_id) WHERE business_id IS NOT NULL
       DO UPDATE SET price = EXCLUDED.price, source = EXCLUDED.source`,
      [bahanId, BUSINESS_ID, tanggalJakarta, item.price, region],
    );
  }

  console.log("[4] Menyiapkan Menu Items & Resep Batch...");
  for (const m of MENUS) {
    await client.query(`
      INSERT INTO menu_items (id, business_id, name, sell_price, batch_yield, weekly_volume, active)
      VALUES ($1, '${BUSINESS_ID}', $2, $3, $4, $5, true)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        sell_price = EXCLUDED.sell_price,
        batch_yield = EXCLUDED.batch_yield,
        weekly_volume = EXCLUDED.weekly_volume;
    `, [m.id, m.name, m.sell_price, m.batch_yield, m.weekly_volume]);

    // Resep
    for (const r of m.recipe) {
      const perPortionQty = r.batch_qty / m.batch_yield;
      const commodityId = CUSTOM_RUNTIME_ID.get(r.commodity_id) ?? r.commodity_id;
      await client.query(`
        INSERT INTO recipe_items (
          menu_item_id, commodity_id, batch_qty, qty, note,
          cara_pakai, jumlah_input, satuan_input
        )
        VALUES ($1, $2, $3, $4, $5, 'per_masak', $3, $6)
        ON CONFLICT (menu_item_id, commodity_id) DO UPDATE SET
          batch_qty = EXCLUDED.batch_qty,
          qty = EXCLUDED.qty,
          note = EXCLUDED.note,
          cara_pakai = EXCLUDED.cara_pakai,
          jumlah_input = EXCLUDED.jumlah_input,
          satuan_input = EXCLUDED.satuan_input;
      `, [m.id, commodityId, r.batch_qty, perPortionQty, r.note, CUSTOM_PRICE.has(r.commodity_id) ? "pcs" : "kg"]);
    }

    // Fixed costs
    await client.query(`DELETE FROM fixed_costs WHERE menu_item_id = $1`, [m.id]);
    for (const f of m.fixed_costs) {
      await client.query(`
        INSERT INTO fixed_costs (menu_item_id, label, amount, is_estimated)
        VALUES ($1, $2, $3, $4);
      `, [m.id, f.label, f.amount, f.is_estimated]);
    }
  }

  console.log("[5] Menarik Data Bank Indonesia (Semarang 90 Hari & Bandung 14 Hari)...");
  const semarangPriceCount = await seedBiRegionPrices(region, 14, 35, 90);
  console.log(`Berhasil batch insert ${semarangPriceCount} baris harga BI Kota Semarang.`);

  const bandungRow = await client.query<{ id: number }>(
    "SELECT id FROM regions WHERE bi_province_id = 12 AND bi_regency_id = 27 LIMIT 1",
  );
  if (bandungRow.rows[0]?.id) {
    try {
      const bandungPriceCount = await seedBiRegionPrices(bandungRow.rows[0].id, 12, 27, 14);
      console.log(`Berhasil batch insert ${bandungPriceCount} baris harga BI Kota Bandung.`);
    } catch (err) {
      console.warn("Peringatan: gagal menarik harga BI Kota Bandung, lanjut tanpa Bandung:", err instanceof Error ? err.message : err);
    }
  }

  // [6] Snapshot 30 hari untuk riwayat untung (ProfitHistory)
  console.log("[6] Menghitung & Menyimpan Snapshot Margin 30 Hari Terakhir...");
  const dateRes = await client.query(`
    SELECT DISTINCT date::text as date FROM prices
    WHERE region_id = $1 AND business_id IS NULL ORDER BY date DESC LIMIT 30;
  `, [region]);
  const dates = dateRes.rows.map((r) => String(r.date));

  for (const targetDate of dates) {
    // Ambil harga pada targetDate
    const pRes = await client.query(`
      SELECT commodity_id, price FROM prices
      WHERE region_id = $2 AND business_id IS NULL AND date = $1
    `, [targetDate,region]);
    const priceMap = new Map<string, number>();
    for (const row of pRes.rows) {
      priceMap.set(row.commodity_id, parseFloat(row.price));
    }

    for (const m of MENUS) {
      let hpp = 0;
      let fromData = 0;
      let missingCount = 0;
      for (const r of m.recipe) {
        const p = CUSTOM_PRICE.get(r.commodity_id) ?? priceMap.get(r.commodity_id);
        if (p === undefined) {
          missingCount++;
          continue;
        }
        hpp += (r.batch_qty / m.batch_yield) * p;
        fromData++;
      }
      for (const f of m.fixed_costs) {
        hpp += f.amount;
      }
      hpp = Math.round(hpp);
      const marginPct = Math.round(((m.sell_price - hpp) / m.sell_price) * 1000) / 10;

      await client.query(`
        INSERT INTO margin_snapshots (menu_item_id, date, hpp, sell_price, margin_pct, from_data, missing_count)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (menu_item_id, date) DO UPDATE SET
          hpp = EXCLUDED.hpp,
          sell_price = EXCLUDED.sell_price,
          margin_pct = EXCLUDED.margin_pct;
      `, [m.id, targetDate, hpp, m.sell_price, marginPct, fromData, missingCount]);
    }
  }

  // [7] Catat di ingest_runs
  console.log("[7] Mencatat Log Audit Ingest...");
  await client.query(`
    INSERT INTO ingest_runs (target_date, region_count, rows_upserted, status, message)
    VALUES ($1, 1, $2, 'ok', 'Seed awal 90 hari harga BI Kota Semarang berhasil');
  `, [dates[0] || tanggalJakarta, semarangPriceCount]);

  // [8] Contoh transaksi Buku Kas (jika tabel cash_entries sudah dimigrasi)
  if (hasCashTable) {
    console.log("[8] Menyiapkan Contoh Transaksi Buku Kas...");
    const snapRes = await client.query<{ menu_item_id: string; hpp: string }>(
      `select distinct on (menu_item_id) menu_item_id, hpp
       from margin_snapshots
       where menu_item_id = any($1::uuid[])
       order by menu_item_id, date desc`,
      [MENUS.map((m) => m.id)],
    );
    const hppMap = new Map(snapRes.rows.map((r) => [r.menu_item_id, Math.round(Number(r.hpp))]));

    const daysAgo = (offset: number) => {
      const d = new Date(tanggalJakarta + "T12:00:00Z");
      d.setUTCDate(d.getUTCDate() - offset);
      return d.toISOString().slice(0, 10);
    };

    const sampleCash = [
      {
        requestId: "10000000-0000-4000-8000-000000000001",
        date: daysAgo(2),
        kind: "sale",
        label: "Ayam Geprek Sambal Korek",
        menuId: MENUS[0].id,
        channel: "langsung",
        qty: 12,
        price: 18000,
        cost: hppMap.get(MENUS[0].id) ?? 13600,
        fee: 0,
      },
      {
        requestId: "10000000-0000-4000-8000-000000000002",
        date: daysAgo(1),
        kind: "sale",
        label: "Ayam Geprek Sambal Korek",
        menuId: MENUS[0].id,
        channel: "antar",
        qty: 8,
        price: 21000,
        cost: hppMap.get(MENUS[0].id) ?? 13600,
        fee: 20,
      },
      {
        requestId: "10000000-0000-4000-8000-000000000003",
        date: daysAgo(1),
        kind: "sale",
        label: "Es Teh Manis Jumbo",
        menuId: MENUS[5].id,
        channel: "langsung",
        qty: 15,
        price: 5000,
        cost: hppMap.get(MENUS[5].id) ?? 1600,
        fee: 0,
      },
      {
        requestId: "10000000-0000-4000-8000-000000000004",
        date: daysAgo(0),
        kind: "expense",
        label: "Isi ulang gas elpiji 3 kg",
        menuId: null,
        channel: "langsung",
        qty: 1,
        price: 22000,
        cost: 0,
        fee: 0,
      },
    ];

    for (const entry of sampleCash) {
      await client.query(
        `insert into cash_entries (business_id, request_id, entry_date, kind, label, menu_id, channel, quantity, unit_price, unit_cost, fee_pct)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         on conflict (business_id, request_id) do nothing`,
        [
          BUSINESS_ID,
          entry.requestId,
          entry.date,
          entry.kind,
          entry.label,
          entry.menuId,
          entry.channel,
          entry.qty,
          entry.price,
          entry.cost,
          entry.fee,
        ],
      );
    }
  }

  console.log("✅ SELESAI SEED DATABASE SUPABASE DENGAN SEMPURNA!");
  await client.end();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
