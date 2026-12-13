import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'backend/src/data');

// In-memory mutex/queue to serialize writes per JSON file and prevent race conditions
const fileQueues: Map<string, Promise<any>> = new Map();

function runInQueue<T>(key: string, task: () => Promise<T>): Promise<T> {
  const currentQueue = fileQueues.get(key) || Promise.resolve();
  const nextQueue = currentQueue.then(task, task); // run even if previous rejected
  fileQueues.set(key, nextQueue);
  return nextQueue;
}

export class JsonDbService {
  private static getFilePath(filename: string): string {
    const cleanName = filename.endsWith('.json') ? filename : `${filename}.json`;
    return path.join(DATA_DIR, cleanName);
  }

  static async read<T = any>(filename: string): Promise<T[]> {
    const filePath = this.getFilePath(filename);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as T[];
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        await this.write(filename, []);
        return [];
      }
      console.error(`Error reading ${filename}:`, err);
      throw new Error(`Failed to read database file: ${filename}`);
    }
  }

  static async write<T = any>(filename: string, data: T[]): Promise<void> {
    const filePath = this.getFilePath(filename);
    const tempPath = `${filePath}.${Date.now()}.${Math.random().toString(36).substring(2, 7)}.tmp`;
    try {
      const jsonString = JSON.stringify(data, null, 2);
      await fs.writeFile(tempPath, jsonString, 'utf-8');
      await fs.rename(tempPath, filePath);
    } catch (err: any) {
      console.error(`Error writing ${filename}:`, err);
      try {
        await fs.unlink(tempPath);
      } catch {}
      throw new Error(`Failed to write to database file: ${filename}`);
    }
  }

  static async findById<T extends { id: number }>(filename: string, id: number): Promise<T | null> {
    const items = await this.read<T>(filename);
    const numericId = Number(id);
    return items.find((item) => item.id === numericId) || null;
  }

  static async create<T = any>(filename: string, newItem: any): Promise<T> {
    return runInQueue(filename, async () => {
      const items = await this.read<any>(filename);
      const maxId = items.reduce((max: number, item: any) => (item.id > max ? item.id : max), 0);
      const record = {
        id: maxId + 1,
        ...newItem,
      } as T;
      items.push(record);
      await this.write(filename, items);
      return record;
    });
  }

  static async update<T = any>(
    filename: string,
    id: number,
    updates: any
  ): Promise<T | null> {
    return runInQueue(filename, async () => {
      const items = await this.read<any>(filename);
      const numericId = Number(id);
      const index = items.findIndex((item) => item.id === numericId);
      if (index === -1) return null;

      items[index] = {
        ...items[index],
        ...updates,
        id: numericId, // ID cannot be overwritten
      };

      await this.write(filename, items);
      return items[index] as T;
    });
  }

  static async delete(filename: string, id: number): Promise<boolean> {
    return runInQueue(filename, async () => {
      const items = await this.read<any>(filename);
      const numericId = Number(id);
      const filtered = items.filter((item) => item.id !== numericId);
      if (filtered.length === items.length) {
        return false;
      }
      await this.write(filename, filtered);
      return true;
    });
  }
}
