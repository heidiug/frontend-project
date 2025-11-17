export function generateToken(userId:number,username:string):string {
    const payload = `${userId}:${username}:${Date.now()}`
    return  btoa(payload)
}

export function parseToken(token:string): { userId: number; username: string } | null {
    try {
        const decode = atob(token)
        const [userId, username] = decode.split(':')
        if (!userId || !username) return null
        return { userId: Number(userId), username }
    } catch {
        return null
    }
}