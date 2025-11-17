import instance, { baseURL, setupInterceptors } from "./request.ts"
import { hasPermission, hasAnyPermission } from "./auth.ts"
import { generateToken, parseToken} from './token.ts'
import { formatDate, formatDateOnly, formatTimeOnly, formatDateTime } from './date.ts'
import { mixColors } from './color.ts'
// 导出 instance, baseURL, 和 setupInterceptors 供主应用在 main.ts 和 api/*.ts 中使用
export { instance, baseURL, setupInterceptors }
export { hasPermission, hasAnyPermission }
export { generateToken, parseToken }
export { formatDate, formatDateOnly, formatTimeOnly, formatDateTime }
export { mixColors }
