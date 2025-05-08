import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    let errorMessage = res.statusText;
    try {
      // Try to parse the response as JSON
      const errorData = await res.json();
      errorMessage = errorData.message || JSON.stringify(errorData);
    } catch (e) {
      // If JSON parsing fails, use text
      try {
        const text = await res.text();
        errorMessage = text || errorMessage;
      } catch (textError) {
        console.error("Error getting error message text:", textError);
      }
    }
    
    console.error(`API Error ${res.status}: ${errorMessage}`);
    throw new Error(errorMessage);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  try {
    console.log(`API Request: ${method} ${url}`, data ? 'with data' : 'no data');
    
    const res = await fetch(url, {
      method,
      headers: data ? { "Content-Type": "application/json" } : {},
      body: data ? JSON.stringify(data) : undefined,
      credentials: "include",
    });

    console.log(`API Response: ${method} ${url} - Status: ${res.status}`, res.ok ? 'OK' : 'Error');
    
    // Clone the response so we can still read it after checking if it's ok
    const resClone = res.clone();
    
    await throwIfResNotOk(resClone);
    return res;
  } catch (error) {
    console.error(`API Request failed: ${method} ${url}`, error);
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    try {
      console.log(`Query Request: ${queryKey[0]}`);
      
      const res = await fetch(queryKey[0] as string, {
        credentials: "include",
      });
      
      console.log(`Query Response: ${queryKey[0]} - Status: ${res.status}`, res.ok ? 'OK' : 'Error');

      if (unauthorizedBehavior === "returnNull" && res.status === 401) {
        console.log(`Query ${queryKey[0]} returned 401, handling with returnNull`);
        return null;
      }

      // Clone the response so we can still read it after checking if it's ok
      const resClone = res.clone();
      
      await throwIfResNotOk(resClone);
      const data = await res.json();
      console.log(`Query Data for ${queryKey[0]}:`, data);
      return data;
    } catch (error) {
      console.error(`Query failed: ${queryKey[0]}`, error);
      throw error;
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
