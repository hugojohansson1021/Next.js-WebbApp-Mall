// app/admin/secure-links/components/DeleteConfirmationModal.tsx
"use client";

import React from "react";

interface DeleteConfirmationModalProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmationModal({ 
  onCancel,
  onConfirm
}: DeleteConfirmationModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Bekräfta borttagning</h2>
        <p className="text-gray-700 mb-6">
          Är du säker på att du vill ta bort denna länk?
          <span className="text-red-600 block mt-1">
            Detta kommer även att ta bort den uppladdade filen.
          </span>
        </p>
        
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Avbryt
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Ta bort
          </button>
        </div>
      </div>
    </div>
  );
}