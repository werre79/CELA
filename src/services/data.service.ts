import { Injectable } from '@angular/core';
import { Client, Account, Databases, Storage, ID, Query } from 'appwrite';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private client = new Client();
  private account: Account;
  private databases: Databases;
  private storage: Storage;
  // Один запит account.get() на завантаження сторінки замість окремого в кожному компоненті
  private currentUser: Promise<{ email: string } | null> | null = null;

  constructor() {
    this.client
      .setEndpoint(environment.appwrite.endpoint)
      .setProject(environment.appwrite.projectId);

    this.account = new Account(this.client);
    this.databases = new Databases(this.client);
    this.storage = new Storage(this.client);
  }

  // ========================
  //     AUTH
  // ========================

  async login(email: string, password: string): Promise<void> {
    this.currentUser = null;
    await this.account.createEmailPasswordSession(email, password);
  }

  async logout(): Promise<void> {
    this.currentUser = null;
    try {
      await this.account.deleteSession('current');
    } catch (e) {
      console.error('Logout error', e);
    }
  }

  getCurrentUser(): Promise<{ email: string } | null> {
    this.currentUser ??= this.account.get()
      .then(user => ({ email: user.email }))
      .catch(() => null);
    return this.currentUser;
  }

  // ========================
  //     READ
  // ========================

  async getProjects(): Promise<any[]> {
    try {
      const res = await this.databases.listDocuments(
        environment.appwrite.databaseId,
        environment.appwrite.collections.projects,
        [Query.orderDesc('createdAt')]
      );
      return res.documents;
    } catch (e) {
      console.error(e);
      return [];
    }
  }

  async getProjectById(id: string): Promise<any | null> {
    try {
      return await this.databases.getDocument(
        environment.appwrite.databaseId,
        environment.appwrite.collections.projects,
        id
      );
    } catch {
      return null;
    }
  }

  /** Посилання на проєкт може містити як slug, так і Appwrite ID (20 символів без дефісів). */
  async getProjectByIdOrSlug(idOrSlug: string): Promise<any | null> {
    const looksLikeId = idOrSlug.length === 20 && !idOrSlug.includes('-');
    if (looksLikeId) {
      const byId = await this.getProjectById(idOrSlug);
      if (byId) return byId;
    }
    return this.getProjectBySlug(idOrSlug);
  }

  async getProjectBySlug(slug: string): Promise<any | null> {
    try {
      const res = await this.databases.listDocuments(
        environment.appwrite.databaseId,
        environment.appwrite.collections.projects,
        [Query.equal('slug', slug), Query.limit(1)]
      );
      return res.documents.length > 0 ? res.documents[0] : null;
    } catch (error) {
      console.error('getProjectBySlug failed:', error);
      return null;
    }
  }

  async getNews(): Promise<any[]> {
    try {
      const res = await this.databases.listDocuments(
        environment.appwrite.databaseId,
        environment.appwrite.collections.news,
        [Query.orderDesc('date')]
      );
      return res.documents;
    } catch {
      return [];
    }
  }

  async getNewsById(id: string): Promise<any | null> {
    try {
      return await this.databases.getDocument(
        environment.appwrite.databaseId,
        environment.appwrite.collections.news,
        id
      );
    } catch {
      return null;
    }
  }

  async getPublications(): Promise<any[]> {
    try {
      const res = await this.databases.listDocuments(
        environment.appwrite.databaseId,
        environment.appwrite.collections.publications,
        [Query.orderDesc('createdAt')]
      );
      return res.documents;
    } catch {
      return [];
    }
  }

  async getPublicationById(id: string): Promise<any | null> {
    try {
      return await this.databases.getDocument(
        environment.appwrite.databaseId,
        environment.appwrite.collections.publications,
        id
      );
    } catch {
      return null;
    }
  }

  async getTeam(): Promise<any[]> {
    try {
      const res = await this.databases.listDocuments(
        environment.appwrite.databaseId,
        environment.appwrite.collections.team,
        [Query.orderDesc('createdAt')]
      );
      return res.documents;
    } catch {
      return [];
    }
  }

  // ========================
  //     WRITE (Admin panel)
  // ========================

  async uploadFile(file: File): Promise<string> {
    const res = await this.storage.createFile(
      environment.appwrite.bucketId,
      ID.unique(),
      file
    );
    // Construct the file view URL
    const fileUrl = this.storage.getFileView(
      environment.appwrite.bucketId,
      res.$id
    );
    return fileUrl.href;
  }

  async createProject(data: any): Promise<any> {
    data.createdAt = new Date().toISOString();
    return await this.databases.createDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.projects,
      ID.unique(),
      data
    );
  }

  async addTeamMember(data: any): Promise<any> {
    data.createdAt = new Date().toISOString();
    return await this.databases.createDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.team,
      ID.unique(),
      data
    );
  }

  async deleteTeamMember(id: string): Promise<void> {
    await this.databases.deleteDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.team,
      id
    );
  }

  async addNews(data: any): Promise<any> {
    data.createdAt = new Date().toISOString();
    if (!data.date) data.date = data.createdAt;
    return await this.databases.createDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.news,
      ID.unique(),
      data
    );
  }

  async addPublication(data: any): Promise<any> {
    data.createdAt = new Date().toISOString();
    return await this.databases.createDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.publications,
      ID.unique(),
      data
    );
  }

  async updateProject(id: string, data: any): Promise<any> {
    return await this.databases.updateDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.projects,
      id,
      data
    );
  }

  async updateNews(id: string, data: any): Promise<any> {
    return await this.databases.updateDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.news,
      id,
      data
    );
  }

  async updatePublication(id: string, data: any): Promise<any> {
    return await this.databases.updateDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.publications,
      id,
      data
    );
  }

  async deleteProject(id: string): Promise<void> {
    await this.databases.deleteDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.projects,
      id
    );
  }

  async deleteNews(id: string): Promise<void> {
    await this.databases.deleteDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.news,
      id
    );
  }

  async deletePublication(id: string): Promise<void> {
    await this.databases.deleteDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.publications,
      id
    );
  }

  async updateTeamMember(id: string, data: any): Promise<any> {
    return await this.databases.updateDocument(
      environment.appwrite.databaseId,
      environment.appwrite.collections.team,
      id,
      data
    );
  }

  // ========================
  //     HELPERS
  // ========================

  static generateSlugFromTitle(title: string): string {
    if (!title) return '';
    const ukrMap: Record<string, string> = {
      'а': 'a', 'б': 'b', 'в': 'v', 'г': 'h', 'ґ': 'g', 'д': 'd', 'е': 'e',
      'є': 'ye', 'ж': 'zh', 'з': 'z', 'и': 'y', 'і': 'i', 'ї': 'yi', 'й': 'y',
      'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r',
      'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch',
      'ш': 'sh', 'щ': 'shch', 'ь': '', 'ю': 'yu', 'я': 'ya', ' ': '-'
    };
    return title.toLowerCase().split('').map(char => {
      if (char in ukrMap) return ukrMap[char];
      if (/[a-z0-9-]/.test(char)) return char;
      return '';
    }).join('').replace(/-+/g, '-').replace(/^-|-$/g, '');
  }
}
