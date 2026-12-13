import React, { createContext, useContext, useState, useEffect } from 'react';
import { farmApi } from '../api/farmApi';
import { useAuth } from './AuthContext';

export interface FarmItem {
  id: number;
  farmerId: number;
  name: string;
  location: string;
  sizeHectares: number;
  soilType: string;
  soilDescription?: string;
  status: string;
  description: string;
  ownerName?: string;
  cropCount?: number;
  livestockCount?: number;
}

interface FarmContextType {
  farms: FarmItem[];
  selectedFarmId: number | null; // null means 'All Farms'
  setSelectedFarmId: (id: number | null) => void;
  selectedFarm: FarmItem | null;
  loadingFarms: boolean;
  refreshFarms: () => Promise<void>;
}

const FarmContext = createContext<FarmContextType | undefined>(undefined);

export const FarmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [farms, setFarms] = useState<FarmItem[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<number | null>(null);
  const [loadingFarms, setLoadingFarms] = useState<boolean>(false);

  const fetchFarms = async () => {
    if (!user) {
      setFarms([]);
      setSelectedFarmId(null);
      return;
    }

    setLoadingFarms(true);
    try {
      const res = await farmApi.getAll();
      if (res.success && Array.isArray(res.data)) {
        setFarms(res.data);
      }
    } catch (err) {
      console.error('Failed to load farms in FarmContext:', err);
    } finally {
      setLoadingFarms(false);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, [user]);

  const selectedFarm = farms.find((f) => f.id === selectedFarmId) || null;

  return (
    <FarmContext.Provider
      value={{
        farms,
        selectedFarmId,
        setSelectedFarmId,
        selectedFarm,
        loadingFarms,
        refreshFarms: fetchFarms,
      }}
    >
      {children}
    </FarmContext.Provider>
  );
};

export const useFarm = () => {
  const context = useContext(FarmContext);
  if (!context) {
    throw new Error('useFarm must be used within a FarmProvider');
  }
  return context;
};
