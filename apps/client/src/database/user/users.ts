import type { UserRecord } from "./type"

class UserTable {
    private storageKey = 'MOCK_DB_USERS'//模拟用户数据库存储在localStorage中

    init() {
        if (!this.getAll().length) {
            this.seed() // 初始化种子数据
        }
    }

    getAll(): UserRecord[] {
        const data = localStorage.getItem(this.storageKey)
        return data ? JSON.parse(data) : []
    }

    findById(id: number): UserRecord | null {
        const users = this.getAll()
        return users.find(user => user.id === id) || null
    }

    findByUsername(username: string): UserRecord | null {
        const users = this.getAll()
        return users.find(user => user.username === username) || null
    }

    create(user:{
        name?: string
        username:string
        password:string
        gender?: 'male' | 'female'
        phone?: string
        email?: string
        roles:string[]
        permissions:string[]
        status?: 'active' | 'inactive'
    }): UserRecord {
        const users = this.getAll()
        const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1
        const newUser: UserRecord = {
            ...user,
            id: newId,
            status: user.status || 'active',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        }
        users.push(newUser)
        this.save(users)
        return newUser
    }

    update(id: number, updates: Partial<Omit<UserRecord, 'id' | 'password'>>): UserRecord | null {
        const users = this.getAll()
        const index = users.findIndex(u => u.id === id)
        if (index === -1) return null
        
        users[index] = {
            ...users[index],
            ...updates,
            updatedAt: Date.now(),
        }
        this.save(users)
        return users[index]
    }

    updatePassword(id: number, newPassword: string): boolean {
        const users = this.getAll()
        const index = users.findIndex(u => u.id === id)
        if (index === -1) return false
        
        users[index].password = newPassword
        users[index].updatedAt = Date.now()
        this.save(users)
        return true
    }

    delete(id: number): boolean {
        const users = this.getAll()
        const index = users.findIndex(u => u.id === id)
        if (index === -1) return false
        
        users.splice(index, 1)
        this.save(users)
        return true
    }

    private save(users: UserRecord[]): void {
        localStorage.setItem(this.storageKey, JSON.stringify(users))
    }

    private seed(): void {
        const initialUsers: UserRecord[] = [
            {
                id: 1,
                name: '管理员',
                username: 'admin',
                password: 'admin123',
                gender: 'male',
                phone: '13800138000',
                email: 'admin@example.com',
                roles: ['admin'],
                permissions: ['processDesigner:view', 'processDesigner:edit', 'taskApproval:view', 'taskApproval:approve', 'dataDashboard:view', 'dashboard:view', 'user:view', 'user:edit'],
                status: 'active',
                createdAt: Date.now(),
                updatedAt: Date.now(),
            }
        ]
        this.save(initialUsers)
    }
}

export const userTable = new UserTable()