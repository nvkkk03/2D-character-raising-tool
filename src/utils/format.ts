import dayjs from 'dayjs';

// 格式化时间戳：YYYY-MM-DD HH:mm
export const formatDateTime = (timestamp: number): string => {
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm');
};
