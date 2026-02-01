/**
 * 文件哈希计算工具
 * 用于生成文件的哈希值，用于数据存证
 */

/**
 * 计算文件的SHA-256哈希值
 * @param file 要计算哈希的文件
 * @returns Promise<string> 文件的SHA-256哈希值
 */
export const calculateFileHash = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hexHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        resolve(hexHash);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };

    reader.readAsArrayBuffer(file);
  });
};

/**
 * 计算字符串的SHA-256哈希值
 * @param str 要计算哈希的字符串
 * @returns Promise<string> 字符串的SHA-256哈希值
 */
export const calculateStringHash = async (str: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hexHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hexHash;
};
