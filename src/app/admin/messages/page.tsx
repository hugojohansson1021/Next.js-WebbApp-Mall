// app/admin/messages/page.tsx
"use client";
import { useEffect, useState } from "react";
import MessagesTable from "../components/AdminMessages";

export default function MessagesPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Meddelanden</h1>
        <p className="text-gray-500 mt-1">Hantera inkommande kontaktförfrågningar</p>
      </div>
      <MessagesTable />
    </div>
  );
}