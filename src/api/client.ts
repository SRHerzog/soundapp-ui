const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface Feature {
  id: string;
  fv: number[];
  tag: string;
}

export interface FeaturesResponse {
  success: boolean;
  count: number;
  features: Feature[];
}

export interface FeaturesByTagResponse {
  success: boolean;
  tag: string;
  count: number;
  features: Feature[];
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface FeaturesCountResponse {
  success: boolean;
  counts: TagCount[];
}

export interface HealthResponse {
  success: boolean;
  status: string;
}

export interface ErrorResponse {
  success: false;
  error: string;
}

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public response?: ErrorResponse
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new ApiError(
      errorData?.error || `Request failed with status ${response.status}`,
      response.status,
      errorData
    );
  }

  return response.json();
}

export async function getFeatures(): Promise<FeaturesResponse> {
  return request<FeaturesResponse>('/features');
}

export async function getFeaturesCount(): Promise<FeaturesCountResponse> {
  return request<FeaturesCountResponse>('/features/count');
}

export async function getFeaturesByTag(tag: string): Promise<FeaturesByTagResponse> {
  return request<FeaturesByTagResponse>(`/features/${encodeURIComponent(tag)}`);
}

export async function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>('/health');
}

export { ApiError };
