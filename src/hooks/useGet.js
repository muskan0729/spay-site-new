import { useState, useCallback, useEffect } from 'react';
import { apiClient } from './useApi';

export const useGet = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { lazy = false, params = {}, headers = {} } = options;
  
  // Stringify dependencies to prevent infinite re-renders
  const stringifiedParams = JSON.stringify(params);
  const stringifiedHeaders = JSON.stringify(headers);

  const fetchData = useCallback(async (queryParams = {}) => {
    if (!url) return { success: false, error: 'No URL provided' };
    
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(url, {
        params: { ...params, ...queryParams },
        headers,
      });
      setData(response.data);
      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage = 
        err.response?.data?.message || 
        err.response?.data?.error || 
        err.message || 
        'Failed to fetch data';
        
      console.error(`API GET Error [${url}]:`, err.response?.data || err.message);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, stringifiedParams, stringifiedHeaders]);

  useEffect(() => {
    if (!lazy && url) {
      fetchData();
    }
  }, [fetchData, lazy, url]);

  const refetch = useCallback((newParams = {}) => {
    return fetchData(newParams);
  }, [fetchData]);

  return { data, loading, error, refetch };
};

export const useGetById = (url, id, options = {}) => {
  return useGet(id ? `${url}/${id}` : null, { lazy: !id, ...options });
};

// FIXED: Removed the infinite setState useEffect loop
export const useGetPaginated = (url, options = {}) => {
  const [page, setPage] = useState(1);
  const [limit] = useState(options.limit || 10);

  const { data, loading, error, refetch } = useGet(url, {
    ...options,
    params: { page, limit, ...options.params },
  });

  // Calculate pagination directly instead of using useEffect
  const pagination = {
    page,
    limit,
    total: data?.total || 0,
    hasMore: data?.next_page_url !== null && data?.next_page_url !== undefined,
  };

  const nextPage = useCallback(() => {
    if (pagination.hasMore) {
      const next = page + 1;
      setPage(next);
      refetch({ page: next, limit });
    }
  }, [page, limit, pagination.hasMore, refetch]);

  const prevPage = useCallback(() => {
    if (page > 1) {
      const prev = page - 1;
      setPage(prev);
      refetch({ page: prev, limit });
    }
  }, [page, limit, refetch]);

  const goToPage = useCallback((newPage) => {
    setPage(newPage);
    refetch({ page: newPage, limit });
  }, [limit, refetch]);

  return {
    data,
    loading,
    error,
    pagination,
    nextPage,
    prevPage,
    goToPage,
    refetch,
  };
};