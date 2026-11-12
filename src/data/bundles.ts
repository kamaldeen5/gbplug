export type ServiceType = 'data_bundles' | 'mtn_flexa';

export interface Network {
  id: 'mtn' | 'telecel' | 'airteltigo';
  name: string;
  displayName: string;
  badgeColor?: string;
  color: string;
  phonePrefixes: string[];
}

export interface BundleOption {
  id: string;
  productId: string;
  name: string;
  data: string;
  costPrice: number;
  price: number;
  validity: string;
  popular?: boolean;
  serviceType?: ServiceType;
}

export const NETWORKS: Network[] = [
  {
    id: 'mtn',
    name: 'MTN',
    displayName: 'MTN',
    color: '#FFCC00',
    phonePrefixes: ['024', '054', '055', '059', '025', '053'],
  },
  {
    id: 'telecel',
    name: 'Telecel',
    displayName: 'Telecel',
    color: '#E60000',
    phonePrefixes: ['020', '050'],
  },
  {
    id: 'airteltigo',
    name: 'AirtelTigo',
    displayName: 'AirtelTigo',
    color: '#003399',
    phonePrefixes: ['027', '057', '026', '056'],
  },
];

export const FLEXA_TO_STANDARD_MTN_MAP: Record<string, string> = {
  'e5825a25-f365-4926-b78e-8a5b7d2a1c40': '17490299-29e5-4e73-bcae-85be8ed68972', // 1GB
  'b285a7da-adea-4bdd-be49-8dd54ad2663f': '15f90b99-ae56-41d1-bc86-0770ba7d8d74', // 2GB
  '211647ff-747a-4c00-99d1-f793ced9755c': 'cb0f6cf3-efa5-4cc1-a1a9-27ac095130a0', // 3GB
  'd56621a9-875a-496d-b216-cc21cb5bae02': 'd5898b8c-9979-4a09-bc52-f08430157498', // 4GB
  '440262fb-f6fe-4c43-89f3-b6c470f24fea': 'ca208754-ed35-4f7a-af14-f103691947c8', // 5GB
  '81cc78fc-3e21-45f0-ac54-1fafa3f01923': 'f6a726a5-f3cb-43fb-afa1-bd273337057d', // 6GB
  '45caa58f-397c-41d2-a4f1-48ad8d6e1b23': 'c6625d9d-722b-4f33-bf20-9a7eba9a3d6a', // 8GB
  '56456480-f69d-4cb2-8d0f-fd90e5a3e7b7': '16527bc5-9832-476d-913f-1f1abc7e79e8', // 10GB
  'c5418c3a-83fb-461b-ba61-59c1583d5699': '3c78af77-a372-4bf8-9a5b-23dc7c45a134', // 15GB
  '02c2d960-3676-4e34-b96e-3791b8c2b16c': 'b6cdc71b-7701-46fa-b773-9fd92a241c1f', // 20GB
  '6912f2a7-8c03-4ef3-9be3-292e1ba407ed': '61cf3850-edb2-48c7-8ccd-15a6a7ce7737', // 25GB
  'a18f4d14-fac2-4277-901e-d8732b3cfa8e': '90dde8e8-320c-4580-98ec-cabdc77a00ee', // 30GB
  '6be0cb96-ba7e-4bb1-a993-82cbc4adca62': 'a6709756-6b41-4adf-b4d1-516f5598bd44', // 40GB
  '4545d0f0-1181-40e0-83b0-f78a8984824f': 'c63cbabb-6c29-4667-bedd-f63f5d31feeb', // 50GB
};

export const NETWORK_BUNDLES: Record<string, BundleOption[]> = {
  mtn: [
    { id: 'mtn-1',  productId: '17490299-29e5-4e73-bcae-85be8ed68972', name: '1 GB',  data: '1 GB',  costPrice: 4.00,   price: 4.77,   validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-2',  productId: '15f90b99-ae56-41d1-bc86-0770ba7d8d74', name: '2 GB',  data: '2 GB',  costPrice: 8.00,   price: 9.54,   validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-3',  productId: 'cb0f6cf3-efa5-4cc1-a1a9-27ac095130a0', name: '3 GB',  data: '3 GB',  costPrice: 12.00,  price: 14.31,  validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-4',  productId: 'd5898b8c-9979-4a09-bc52-f08430157498', name: '4 GB',  data: '4 GB',  costPrice: 16.00,  price: 19.08,  validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-5',  productId: 'ca208754-ed35-4f7a-af14-f103691947c8', name: '5 GB',  data: '5 GB',  costPrice: 20.00,  price: 23.85,  validity: 'No Expiry', popular: true, serviceType: 'data_bundles' },
    { id: 'mtn-6',  productId: 'f6a726a5-f3cb-43fb-afa1-bd273337057d', name: '6 GB',  data: '6 GB',  costPrice: 24.00,  price: 28.62,  validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-8',  productId: 'c6625d9d-722b-4f33-bf20-9a7eba9a3d6a', name: '8 GB',  data: '8 GB',  costPrice: 33.00,  price: 39.38,  validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-10', productId: '16527bc5-9832-476d-913f-1f1abc7e79e8', name: '10 GB', data: '10 GB', costPrice: 40.00,  price: 47.70,  validity: 'No Expiry', popular: true, serviceType: 'data_bundles' },
    { id: 'mtn-15', productId: '3c78af77-a372-4bf8-9a5b-23dc7c45a134', name: '15 GB', data: '15 GB', costPrice: 59.00,  price: 70.38,  validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-20', productId: 'b6cdc71b-7701-46fa-b773-9fd92a241c1f', name: '20 GB', data: '20 GB', costPrice: 78.00,  price: 93.02,  validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-25', productId: '61cf3850-edb2-48c7-8ccd-15a6a7ce7737', name: '25 GB', data: '25 GB', costPrice: 98.00,  price: 116.87, validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-30', productId: '90dde8e8-320c-4580-98ec-cabdc77a00ee', name: '30 GB', data: '30 GB', costPrice: 119.00, price: 141.93, validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-40', productId: 'a6709756-6b41-4adf-b4d1-516f5598bd44', name: '40 GB', data: '40 GB', costPrice: 160.00, price: 190.80, validity: 'No Expiry', serviceType: 'data_bundles' },
    { id: 'mtn-50', productId: 'c63cbabb-6c29-4667-bedd-f63f5d31feeb', name: '50 GB', data: '50 GB', costPrice: 195.00, price: 232.56, validity: 'No Expiry', serviceType: 'data_bundles' },
  ],
  telecel: [
    { id: 'telecel-5',  productId: 'cc6ac2e0-7711-4ad4-af14-1098fc3addc5', name: '5 GB',  data: '5 GB',  costPrice: 20.0,  price: 21.50,  validity: 'No Expiry' },
    { id: 'telecel-10', productId: 'a1ac61e5-1f4b-4a91-b72d-f30d8496992e', name: '10 GB', data: '10 GB', costPrice: 36.5,  price: 40.00,  validity: 'No Expiry', popular: true },
    { id: 'telecel-15', productId: '2f2b2754-a739-4f7f-9db7-e0e2f6cb32de', name: '15 GB', data: '15 GB', costPrice: 55.0,  price: 60.00,  validity: 'No Expiry' },
    { id: 'telecel-20', productId: '49324be2-be6d-4d64-848d-550973b38c3d', name: '20 GB', data: '20 GB', costPrice: 72.5,  price: 80.00,  validity: 'No Expiry' },
    { id: 'telecel-30', productId: 'ca75855c-39ce-46ca-a82f-0a8c1d087577', name: '30 GB', data: '30 GB', costPrice: 108.0, price: 120.00, validity: 'No Expiry' },
    { id: 'telecel-40', productId: '98038da4-a235-4d0f-bf7f-e9c675df8059', name: '40 GB', data: '40 GB', costPrice: 143.5, price: 158.00, validity: 'No Expiry' },
    { id: 'telecel-50', productId: '07265392-0c48-41f2-b035-3d2b0ff349ec', name: '50 GB', data: '50 GB', costPrice: 178.0, price: 195.00, validity: 'No Expiry' },
  ],
  airteltigo: [
    { id: 'at-1',  productId: '8a62ede0-2bad-4ab3-9737-d4758d218bdc', name: '1 GB',  data: '1 GB',  costPrice: 3.8,   price: 4.30,   validity: 'No Expiry' },
    { id: 'at-2',  productId: '911241cb-16ba-4b30-b0d4-b481286a6565', name: '2 GB',  data: '2 GB',  costPrice: 7.8,   price: 8.70,   validity: 'No Expiry' },
    { id: 'at-5',  productId: '95f93d5f-b3f2-495c-8705-6bcbb73cd30e', name: '5 GB',  data: '5 GB',  costPrice: 19.3,  price: 21.50,  validity: 'No Expiry', popular: true },
    { id: 'at-10', productId: 'd8fdb94b-9300-4740-a8eb-6c070f500819', name: '10 GB', data: '10 GB', costPrice: 37.5,  price: 42.00,  validity: 'No Expiry', popular: true },
    { id: 'at-20', productId: '85444aa0-3af9-4fc9-86c3-c91f2a975c2e', name: '20 GB', data: '20 GB', costPrice: 75.0,  price: 83.00,  validity: 'No Expiry' },
    { id: 'at-30', productId: '21294632-ad60-4fb8-9a84-192f17295573', name: '30 GB', data: '30 GB', costPrice: 111.5, price: 125.00, validity: 'No Expiry' },
    { id: 'at-50', productId: '6e2237df-aaf6-4aa1-93b8-0b5ccad3eed8', name: '50 GB', data: '50 GB', costPrice: 184.5, price: 205.00, validity: 'No Expiry' },
  ],
};

// Regular Normal MTN product mapping helper for manual dispatches
export const REGULAR_MTN_PACKAGES: { gb: number; name: string; productId: string; cost: number }[] = [
  { gb: 1,  name: '1 GB',  productId: '17490299-29e5-4e73-bcae-85be8ed68972', cost: 4.00 },
  { gb: 2,  name: '2 GB',  productId: '15f90b99-ae56-41d1-bc86-0770ba7d8d74', cost: 8.00 },
  { gb: 3,  name: '3 GB',  productId: 'cb0f6cf3-efa5-4cc1-a1a9-27ac095130a0', cost: 12.00 },
  { gb: 4,  name: '4 GB',  productId: 'd5898b8c-9979-4a09-bc52-f08430157498', cost: 16.00 },
  { gb: 5,  name: '5 GB',  productId: 'ca208754-ed35-4f7a-af14-f103691947c8', cost: 20.00 },
  { gb: 6,  name: '6 GB',  productId: 'f6a726a5-f3cb-43fb-afa1-bd273337057d', cost: 24.00 },
  { gb: 8,  name: '8 GB',  productId: 'c6625d9d-722b-4f33-bf20-9a7eba9a3d6a', cost: 33.00 },
  { gb: 10, name: '10 GB', productId: '16527bc5-9832-476d-913f-1f1abc7e79e8', cost: 40.00 },
  { gb: 15, name: '15 GB', productId: '3c78af77-a372-4bf8-9a5b-23dc7c45a134', cost: 59.00 },
  { gb: 20, name: '20 GB', productId: 'b6cdc71b-7701-46fa-b773-9fd92a241c1f', cost: 78.00 },
  { gb: 25, name: '25 GB', productId: '61cf3850-edb2-48c7-8ccd-15a6a7ce7737', cost: 98.00 },
  { gb: 30, name: '30 GB', productId: '90dde8e8-320c-4580-98ec-cabdc77a00ee', cost: 119.00 },
  { gb: 40, name: '40 GB', productId: 'a6709756-6b41-4adf-b4d1-516f5598bd44', cost: 160.00 },
  { gb: 50, name: '50 GB', productId: 'c63cbabb-6c29-4667-bedd-f63f5d31feeb', cost: 195.00 },
];

/**
 * Server-side source of truth for bundle pricing and validation.
 * Used to strictly prevent client-side price tampering and fraud.
 */
export function getOfficialBundle(productIdOrId: string): (BundleOption & { network: string }) | null {
  if (!productIdOrId) return null;
  let clean = productIdOrId.trim();

  // If previous Flexa productId was provided, map seamlessly to standard MTN product
  if (FLEXA_TO_STANDARD_MTN_MAP[clean]) {
    clean = FLEXA_TO_STANDARD_MTN_MAP[clean];
  }

  for (const [netKey, bundles] of Object.entries(NETWORK_BUNDLES)) {
    const found = bundles.find((b) => b.productId === clean || b.id === clean);
    if (found) {
      return { ...found, network: netKey };
    }
  }

  // Check regular MTN packages as well
  const regular = REGULAR_MTN_PACKAGES.find((p) => p.productId === clean);
  if (regular) {
    return {
      id: `regular-${regular.gb}`,
      productId: regular.productId,
      name: regular.name,
      data: regular.name,
      costPrice: regular.cost,
      price: regular.cost,
      validity: 'No Expiry',
      serviceType: 'data_bundles',
      network: 'mtn',
    };
  }

  return null;
}

/**
 * Calculate checkout pricing with a 2% payment processing fee transferred to the user.
 * Displayed exclusively at checkout.
 */
export function calculateCheckoutPrice(basePrice: number): {
  basePrice: number;
  processingFee: number;
  totalPrice: number;
} {
  const safeBase = Number(basePrice) || 0;
  const processingFee = Math.round(safeBase * 0.02 * 100) / 100;
  const totalPrice = Math.round((safeBase + processingFee) * 100) / 100;
  return {
    basePrice: safeBase,
    processingFee,
    totalPrice,
  };
}
