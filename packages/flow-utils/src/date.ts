/**
 * 格式化日期时间
 * @param date 日期时间，可以是 Date 对象、时间戳（number）或日期字符串
 * @param format 格式化模板，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns 格式化后的日期字符串
 */
export function formatDate(date: Date | number | string, format = 'YYYY-MM-DD HH:mm:ss'): string {
  // 转换为 Date 对象
  let dateObj: Date
  
  if (date instanceof Date) {
    dateObj = date
  } else if (typeof date === 'number') {
    // 如果是时间戳（可能是秒或毫秒）
    dateObj = date < 10000000000 ? new Date(date * 1000) : new Date(date)
  } else if (typeof date === 'string') {
    dateObj = new Date(date)
  } else {
    return ''
  }

  // 验证 Date 对象是否有效
  if (isNaN(dateObj.getTime())) {
    return ''
  }

  const dateParts: { [key: string]: string } = {
    'YYYY': dateObj.getFullYear().toString(),
    'YY': dateObj.getFullYear().toString().slice(-2),
    'MM': String(dateObj.getMonth() + 1).padStart(2, '0'),
    'DD': String(dateObj.getDate()).padStart(2, '0'),
    'HH': String(dateObj.getHours()).padStart(2, '0'),
    'mm': String(dateObj.getMinutes()).padStart(2, '0'),
    'ss': String(dateObj.getSeconds()).padStart(2, '0'),
    'SSS': String(dateObj.getMilliseconds()).padStart(3, '0'),
  }

  let formattedDateString = format

  // 按键名长度降序排序，避免替换错误
  const sortedKeys = Object.keys(dateParts).sort((a, b) => b.length - a.length)

  for (const key of sortedKeys) {
    formattedDateString = formattedDateString.replace(new RegExp(key, 'g'), dateParts[key] ?? '')
  }

  return formattedDateString
}

/**
 * 格式化日期（不含时间）
 * @param date 日期时间
 * @returns 格式化后的日期字符串，格式：YYYY-MM-DD
 */
export function formatDateOnly(date: Date | number | string): string {
  return formatDate(date, 'YYYY-MM-DD')
}

/**
 * 格式化时间（不含日期）
 * @param date 日期时间
 * @returns 格式化后的时间字符串，格式：HH:mm:ss
 */
export function formatTimeOnly(date: Date | number | string): string {
  return formatDate(date, 'HH:mm:ss')
}

/**
 * 格式化日期时间（简洁格式）
 * @param date 日期时间
 * @returns 格式化后的日期时间字符串，格式：YYYY-MM-DD HH:mm
 */
export function formatDateTime(date: Date | number | string): string {
  return formatDate(date, 'YYYY-MM-DD HH:mm')
}