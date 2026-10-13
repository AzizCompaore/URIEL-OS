import React, { createContext, useContext } from 'react';

const KeyFiguresContext = createContext(false);

export const KeyFiguresProvider: React.FC<{
  visible: boolean;
  children: React.ReactNode;
}> = ({ visible, children }) => (
  <KeyFiguresContext.Provider value={visible}>{children}</KeyFiguresContext.Provider>
);

export const SensitiveAmount: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const visible = useContext(KeyFiguresContext);
  return <>{visible ? children : <span aria-label="Montant masqué">••••••</span>}</>;
};

export const useKeyFiguresVisible = () => useContext(KeyFiguresContext);
