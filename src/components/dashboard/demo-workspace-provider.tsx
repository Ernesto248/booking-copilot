"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { demoAppointments, demoExpenses, demoRequests } from "@/lib/demo-data";
import type { Appointment, Expense, TattooRequest } from "@/lib/domain";

type DemoWorkspaceValue = {
  requests: TattooRequest[];
  appointments: Appointment[];
  expenses: Expense[];
  setRequests: React.Dispatch<React.SetStateAction<TattooRequest[]>>;
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (appointment: Appointment) => void;
  upsertAppointment: (appointment: Appointment) => void;
  addExpense: (expense: Expense) => void;
  removeExpense: (id: string) => void;
};

const DemoWorkspaceContext = createContext<DemoWorkspaceValue | null>(null);

export function DemoWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [requests, setRequests] = useState<TattooRequest[]>(demoRequests);
  const [appointments, setAppointments] = useState<Appointment[]>(demoAppointments);
  const [expenses, setExpenses] = useState<Expense[]>(demoExpenses);

  const value = useMemo<DemoWorkspaceValue>(() => ({
    requests,
    appointments,
    expenses,
    setRequests,
    addAppointment: (appointment) => setAppointments((current) => [...current, appointment]),
    updateAppointment: (appointment) => setAppointments((current) => current.map((item) => item.id === appointment.id ? appointment : item)),
    upsertAppointment: (appointment) => setAppointments((current) => current.some((item) => item.id === appointment.id) ? current.map((item) => item.id === appointment.id ? appointment : item) : [...current, appointment]),
    addExpense: (expense) => setExpenses((current) => [...current, expense]),
    removeExpense: (id) => setExpenses((current) => current.filter((expense) => expense.id !== id)),
  }), [appointments, expenses, requests]);

  return <DemoWorkspaceContext.Provider value={value}>{children}</DemoWorkspaceContext.Provider>;
}

export function useDemoWorkspace() {
  const value = useContext(DemoWorkspaceContext);
  if (!value) throw new Error("useDemoWorkspace must be used inside DemoWorkspaceProvider");
  return value;
}
