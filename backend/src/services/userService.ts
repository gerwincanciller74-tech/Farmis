import { JsonDbService } from './jsonDbService';

export class UserService {
  static async login(username: string, password: string) {
    const users = await JsonDbService.read<any>('users');
    const user = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (!user) {
      return null;
    }

    let farmer = null;
    if (user.farmerId) {
      farmer = await JsonDbService.findById('farmers', user.farmerId);
    }

    return {
      id: user.id,
      username: user.username,
      role: user.role,
      farmerId: user.farmerId || null,
      farmer,
      token: `proto_token_${user.id}`,
    };
  }

  static async getUserProfile(userId: number) {
    const user = await JsonDbService.findById<any>('users', userId);
    if (!user) return null;

    let farmer = null;
    if (user.farmerId) {
      farmer = await JsonDbService.findById('farmers', user.farmerId);
    }

    return {
      id: user.id,
      username: user.username,
      role: user.role,
      farmerId: user.farmerId || null,
      farmer,
      createdAt: user.createdAt,
    };
  }

  static async getAllUsers() {
    const users = await JsonDbService.read<any>('users');
    const farmers = await JsonDbService.read<any>('farmers');

    return users.map((u) => {
      const linkedFarmer = farmers.find((f) => f.userId === u.id || f.id === u.farmerId);
      return {
        id: u.id,
        username: u.username,
        role: u.role,
        farmerId: u.farmerId,
        farmer: linkedFarmer || null,
        createdAt: u.createdAt,
      };
    });
  }

  static async createUser(data: {
    username: string;
    password: string;
    role: 'admin' | 'farmer';
    fullName?: string;
    contactNumber?: string;
    email?: string;
    address?: string;
  }) {
    const users = await JsonDbService.read<any>('users');
    const exists = users.find((u) => u.username.toLowerCase() === data.username.toLowerCase());
    if (exists) {
      throw new Error('Username already exists');
    }

    let createdFarmer = null;

    // Create user record first
    const newUser: any = await JsonDbService.create('users', {
      username: data.username,
      password: data.password || 'password123',
      role: data.role || 'farmer',
      farmerId: null,
      createdAt: new Date().toISOString(),
    });

    if (newUser.role === 'farmer') {
      createdFarmer = await JsonDbService.create('farmers', {
        userId: newUser.id,
        fullName: data.fullName || data.username,
        contactNumber: data.contactNumber || '',
        email: data.email || '',
        address: data.address || '',
        createdAt: new Date().toISOString(),
      });

      // Update user with farmerId
      await JsonDbService.update('users', newUser.id, { farmerId: createdFarmer.id });
      newUser.farmerId = createdFarmer.id;
    }

    return {
      ...newUser,
      farmer: createdFarmer,
    };
  }

  static async deleteUser(id: number) {
    const user = await JsonDbService.findById<any>('users', id);
    if (!user) return false;

    if (user.farmerId) {
      await JsonDbService.delete('farmers', user.farmerId);
    }
    return await JsonDbService.delete('users', id);
  }
}
