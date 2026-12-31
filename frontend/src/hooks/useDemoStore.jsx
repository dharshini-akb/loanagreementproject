import { createContext, useContext, useState } from 'react';

/**
 * Shared frontend state context.
 * - Preserves separate demo mode toggle for the Dashboard preview.
 * - Carries the real uploaded document and latest Gemini analysis across pages.
 */
const DemoStoreContext = createContext(null);

export function DemoStoreProvider({ children }) {
  const [showDemoData, setShowDemoData] = useState(true);
  const [lastSelectedFile, setLastSelectedFile] = useState(null);
  const [lastUploadedDocument, setLastUploadedDocument] = useState(null);
  const [lastAnalysis, setLastAnalysis] = useState(null);

  return (
    <DemoStoreContext.Provider
      value={{
        showDemoData,
        setShowDemoData,
        lastSelectedFile,
        setLastSelectedFile,
        lastUploadedDocument,
        setLastUploadedDocument,
        lastAnalysis,
        setLastAnalysis,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error('useDemoStore must be used within a DemoStoreProvider');
  }
  return ctx;
}
