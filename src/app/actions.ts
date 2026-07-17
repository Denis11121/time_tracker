"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type TimeEntryInput = {
  date: string;
  startTime: string;
  endTime: string;
  client: string;
  matter?: string;
  billable: boolean;
  notes?: string;
};

function calcDuration(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const diff = (eh * 60 + em - (sh * 60 + sm)) / 60;
  return Math.round(diff * 100) / 100;
}

export async function createTimeEntry(data: TimeEntryInput) {
  const duration = calcDuration(data.startTime, data.endTime);
  if (duration <= 0) throw new Error("End time must be after start time.");

  await prisma.timeEntry.create({
    data: {
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      duration,
      client: data.client,
      matter: data.matter || null,
      billable: data.billable,
      notes: data.notes || null,
    },
  });
  revalidatePath("/");
}

export async function updateTimeEntry(id: string, data: TimeEntryInput) {
  const duration = calcDuration(data.startTime, data.endTime);
  if (duration <= 0) throw new Error("End time must be after start time.");

  await prisma.timeEntry.update({
    where: { id },
    data: {
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      duration,
      client: data.client,
      matter: data.matter || null,
      billable: data.billable,
      notes: data.notes || null,
    },
  });
  revalidatePath("/");
}

export async function deleteTimeEntry(id: string) {
  await prisma.timeEntry.delete({ where: { id } });
  revalidatePath("/");
}

export async function getTimeEntries(filters?: {
  client?: string;
  billable?: string;
  from?: string;
  to?: string;
}) {
  return prisma.timeEntry.findMany({
    where: {
      ...(filters?.client ? { client: filters.client } : {}),
      ...(filters?.billable === "true"
        ? { billable: true }
        : filters?.billable === "false"
        ? { billable: false }
        : {}),
      ...(filters?.from || filters?.to
        ? {
            date: {
              ...(filters?.from ? { gte: filters.from } : {}),
              ...(filters?.to ? { lte: filters.to } : {}),
            },
          }
        : {}),
    },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
  });
}

export async function getClients() {
  const entries = await prisma.timeEntry.findMany({
    select: { client: true },
    distinct: ["client"],
    orderBy: { client: "asc" },
  });
  return entries.map((e) => e.client);
}

export async function getSummary() {
  const all = await prisma.timeEntry.findMany();
  const totalHours = all.reduce((s, e) => s + e.duration, 0);
  const billableHours = all
    .filter((e) => e.billable)
    .reduce((s, e) => s + e.duration, 0);
  const nonBillableHours = totalHours - billableHours;

  const byClient: Record<string, { billable: number; nonBillable: number }> =
    {};
  for (const entry of all) {
    if (!byClient[entry.client])
      byClient[entry.client] = { billable: 0, nonBillable: 0 };
    if (entry.billable) byClient[entry.client].billable += entry.duration;
    else byClient[entry.client].nonBillable += entry.duration;
  }

  return { totalHours, billableHours, nonBillableHours, byClient };
}
