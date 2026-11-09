import partiesData from "@/data/backup/parties.json";
import itemsData from "@/data/backup/items.json";
import invoicesData from "@/data/backup/invoices.json";
import cashReceiptsData from "@/data/backup/cashreceipts.json";
import cashPaymentsData from "@/data/backup/cashpayments.json";
import journalEntriesData from "@/data/backup/journalentries.json";
import categoriesData from "@/data/backup/categories.json";
import accountsData from "@/data/backup/accounts.json";
import banksData from "@/data/backup/banks.json";
import shopProfilesData from "@/data/backup/shopprofiles.json";
import unitsData from "@/data/backup/units.json";
import financialYearsData from "@/data/backup/financialyears.json";
import openingBalancesData from "@/data/backup/openingbalances.json";
import printFormatsData from "@/data/backup/printformats.json";
import documentSettingsData from "@/data/backup/documentsettings.json";
import inventorySettingsData from "@/data/backup/inventorysettings.json";
import otherIncomesData from "@/data/backup/otherincomes.json";
import payrollsData from "@/data/backup/payrolls.json";
import salaryAdvancesData from "@/data/backup/salaryadvances.json";
import usersData from "@/data/backup/users.json";

const memoryStore = new Map<string, any[]>([
  ["parties", partiesData as any[]],
  ["items", itemsData as any[]],
  ["invoices", invoicesData as any[]],
  ["cashreceipts", cashReceiptsData as any[]],
  ["cashpayments", cashPaymentsData as any[]],
  ["journalentries", journalEntriesData as any[]],
  ["categories", categoriesData as any[]],
  ["accounts", accountsData as any[]],
  ["banks", banksData as any[]],
  ["shopprofiles", shopProfilesData as any[]],
  ["units", unitsData as any[]],
  ["financialyears", financialYearsData as any[]],
  ["openingbalances", openingBalancesData as any[]],
  ["printformats", printFormatsData as any[]],
  ["documentsettings", documentSettingsData as any[]],
  ["inventorysettings", inventorySettingsData as any[]],
  ["otherincomes", otherIncomesData as any[]],
  ["payrolls", payrollsData as any[]],
  ["salaryadvances", salaryAdvancesData as any[]],
  ["users", usersData as any[]],
]);

export function getCollectionData(colName: string): any[] {
  const normalized = colName.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (memoryStore.has(normalized)) {
    return memoryStore.get(normalized)!;
  }
  return [];
}

export function queryFallbackDocs(colName: string, constraints?: any[]): any[] {
  let list = [...getCollectionData(colName)];

  if (constraints && constraints.length > 0) {
    for (const c of constraints) {
      if (c.type === "where") {
        list = list.filter(item => {
          const val = item[c.field];
          const target = c.val;

          if (typeof val === "string" && typeof target === "string") {
            if (c.op === "==") return val.toLowerCase() === target.toLowerCase();
            if (c.op === "!=") return val.toLowerCase() !== target.toLowerCase();
          }

          if (c.op === "==") return val == target;
          if (c.op === "!=") return val != target;
          if (c.op === ">") return val > target;
          if (c.op === ">=") return val >= target;
          if (c.op === "<") return val < target;
          if (c.op === "<=") return val <= target;
          if (c.op === "in") return Array.isArray(target) && target.includes(val);
          return true;
        });
      } else if (c.type === "orderBy") {
        list.sort((a, b) => {
          const valA = a[c.field];
          const valB = b[c.field];
          if (valA === valB) return 0;
          if (c.dir === "desc") return valA < valB ? 1 : -1;
          return valA > valB ? 1 : -1;
        });
      } else if (c.type === "limit") {
        list = list.slice(0, c.n);
      }
    }
  }

  return list;
}

export function getFallbackDoc(colName: string, docId: string): any | null {
  const list = getCollectionData(colName);
  return list.find(item => String(item._id || item.id) === String(docId)) || null;
}

export function saveFallbackDoc(colName: string, docId: string, data: any): void {
  const normalized = colName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const list = [...getCollectionData(normalized)];
  const existingIdx = list.findIndex(item => String(item._id || item.id) === String(docId));

  const doc = {
    _id: docId,
    id: docId,
    ...data,
    updatedAt: new Date().toISOString()
  };

  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], ...doc };
  } else {
    list.unshift(doc);
  }

  memoryStore.set(normalized, list);
}

export function deleteFallbackDoc(colName: string, docId: string): void {
  const normalized = colName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const list = getCollectionData(normalized).filter(item => String(item._id || item.id) !== String(docId));
  memoryStore.set(normalized, list);
}
