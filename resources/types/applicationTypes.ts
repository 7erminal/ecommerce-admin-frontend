export type ApplicationShopFullResponseData = {
  ApplicationShopId: string
  Application: ApplicationShopResp
  ShopId: string
}

export type ApplicationShopResp = {
  ApplicationShopId: string
  ApplicationId: string
  ApplicationCode: string
  ApplicationName: string
  ApplicationLogo: string
  ShopId: string
  ShowBanner: boolean
  BannerImages: string
  BorderRadius: string
  ThemeColors: string
  DefaultFontsize: string
  ApplicationImage: string
  DateCreated: string
  DateModified: string
  CreatedBy: string
  ModifiedBy: string
  Active: number
}

export type ApplicationShopsResponse = {
  Success: boolean
  StatusDesc: string
  Result: ApplicationShopResp[]
}
import type { Dispatch } from "react"

export type AuthContextProps = {
  user: UserData | null | undefined
  isAuthenticated: boolean
  currentUser: StoredAuthUser | null
  accessToken: string | null
  refreshToken: string | null
  login: (email: string, password: string) => Promise<LoginResponse>
  register: (data: RegisterParams) => Promise<RegisterResponse>
  logout: () => void
  refreshSession: () => Promise<boolean>
  loading: boolean
  errorMessage: string
  errorRequestId?: string
  setErrorMessage: Dispatch<React.SetStateAction<string>>
}

/* ===== Roles, Actions & Permissions ===== */

/** Action attached to a role permission (mirrors the backend `Actions` struct). */
export type Actions = {
  ActionId: number;
  Action: string;
  Description: string;
}

/** Permission attached to a role permission (mirrors the backend `Permissions` struct). */
export type Permissions = {
  PermissionId: number;
  Permission: string;
  PermissionCode: string;
  PermissionDescription: string;
}

/** One row of `Roles.RolePermissions` (mirrors the backend `Role_permissions` struct). */
export type RolePermission = {
  RolePermissionId: number;
  Role: Role | null;
  Permission: Permissions | null;
  Action: Actions | null;
}

/** A role with its permissions already nested (mirrors the backend `Roles` struct). */
export type Role = {
  RoleId: number;
  Role: string;
  Description: string;
  Active: number;
  RolePermissions: Array<RolePermission>;
}

export type AddRole = {
  Role: string;
  Description: string;
}

/** The verb the backend expects in `UpdateRolePermissionRequest.Action`. */
export type RolePermissionAction = "ADD" | "REMOVE";

export type UpdateRolePermissionRequest = {
  Role: string;
  Action: RolePermissionAction;
  PermissionCode: string;
  ActionCode: string;
}

export type ActionData = {
  ActionId: number;
  Action: string;
  Description: string;
  Active?: number;
  DateCreated?: string;
  DateModified?: string;
  CreatedBy?: number;
  ModifiedBy?: number;
}

export type PermissionData = {
  PermissionId: number;
  Permission: string;
  PermissionCode: string;
  PermissionDescription: string;
  DateCreated?: string;
  DateModified?: string;
  CreatedBy?: number;
  ModifiedBy?: number;
}

export type RoleGatewayResponseDTO = {
  Success: boolean
  Result: Role | null
  StatusDesc: string
}

export type RolesAllGatewayResponseDTO = {
  Success: boolean
  Result: Array<Role> | null
  StatusDesc: string
}

export type ActionsResponse = {
  Success: boolean
  Result: Array<ActionData> | null
  StatusDesc: string
}

export type PermissionsResponseDTO = {
  StatusCode: number
  Result: Array<PermissionData> | null
  StatusDesc: string
}

/**
 * Auth/Token Types
 */
export type AuthenticationDTO = {
  Email: string;
  Password: string;
}

export type TokenResponseDTO = {
	AccessToken: string
	RefreshToken: string
	TokenType: string
	ExpiresIn: number
}

export type LoginDataResponseDTO = {
	UserType: string
	Token: TokenResponseDTO
}

export type LoginTokenResponseDTO = {
  Success: boolean
  StatusDesc: string
  Result: LoginDataResponseDTO
}

export type RefreshTokenRequest = {
  Value: string
}

export type LoginResponse = {
	Success: boolean
	Result: LoginDataResponseDTO | null
	StatusDesc: string
}

export type RegisterResponse = LoginResponse

export type RegisterRequestDTO = {
  Email: string
  FirstName: string
  LastName: string
  PhoneNumber: string
  Password: string
  Dob: string
  RoleId: string
}

/**
 * User Gateway/Session Types
 */
export type UserGatewayRole = {
  Role: string
}

export type UserGatewayBranch = {
  BranchId?: number
  Branch?: string
}

export type UserGatewayExtraDetails = {
  Branch?: UserGatewayBranch
}

export type UserGateway = {
  UserId: number
  FirstName: string
  LastName: string
  Username: string
  Email: string
  PhoneNumber: string
  ImagePath?: string
  Customer?: UserGatewayExtraDetails
  Status: string
  IsVerified?: boolean
  Role?: UserGatewayRole
  DateRegistered?: string
}

export type UserGatewayResponseDTO = {
  Success: boolean
  Result: UserGateway | null
  StatusDesc: string
}

export type CategoryResponseDTO = {
  Success: boolean
  Result: Category | null
  StatusDesc: string
}

export type FeatureResponseDTO = {
  Success: boolean
  Result: Feature | null
  StatusDesc: string
}

export type PurposeResponseDTO = {
  Success: boolean
  Result: Purpose | null
  StatusDesc: string
}

export type CategoriesResponseDTO = {
  Success: boolean
  Result: Array<Category> | null
  StatusDesc: string
}

export type IdTypesResponseDTO = {
  Success: boolean
  Result: Array<IdType> | null
  StatusDesc: string
}

export type FeaturesResponseDTO = {
  Success: boolean
  Result: Array<Feature> | null
  StatusDesc: string
}

export type PurposesResponseDTO = {
  Success: boolean
  Result: Array<Purpose> | null
  StatusDesc: string
}

export type Item = {
  ProductId: Number | string
  ProductName: string
  Description: string
  ImagePath: string
  Weight: string
  ProductPrice: number
  ProductCostPrice: number
  Quantity: number
  Branch?: UserGatewayBranch
  Category?: Category
  AvailableSizes?: Array<string>
  AvailableColors?: Array<string>
  Purposes?: Array<Purpose>
  Features?: Array<Feature>
  Status: string
}

export type ItemsData = {
  Count: number
  Data: Array<Item>
}

export type ItemsResponseDTO = {
  Success: boolean
  Result: ItemsData | null
  StatusDesc: string
}

export type ItemResponseDTO = {
  Success: boolean
  Result: Item | null
  StatusDesc: string
}

export type AddCategory = {
  CategoryImage: File | undefined
  CategoryName: string
  CategoryDescription: string
}

export type AddFeature = {
  FeatureImage: File | undefined
  FeatureName: string
  FeatureDescription: string
}

export type AddPurpose = {
  PurposeImage: File | undefined
  PurposeName: string
  PurposeDescription: string
}

export type AddItem = {
  ImagePath: string
  ImagePaths?: Array<string>
  ProductName: string
  Description: string
  Purposes: Array<number> | undefined
  Features: Array<number> | undefined
  AvailableSizes: Array<string> | undefined
  AvailableColors: Array<string> | undefined
  Quantity: number
  CostPrice: number
  SellingPrice: number
  QuantityAlert: number
  Weight: string
  CategoryId?: number
}

export type EditItem = {
  ProductId: Number | string
  ProductName: string
  Description: string
  ImagePath: string
  ImagePaths?: Array<string>
  Purposes: Array<number> | undefined
  Features: Array<number> | undefined
  AvailableSizes: Array<string> | undefined
  AvailableColors: Array<string> | undefined
  Quantity: number
  CostPrice: number
  SellingPrice: number
  QuantityAlert: number
  Weight: string
  CategoryId?: number
}

export type EditItemPayload = {
  ProductName: string
  Description: string
  ImagePath: string
  ImagePaths?: Array<string>
  Purposes: Array<number> | undefined
  Features: Array<number> | undefined
  AvailableSizes: Array<string> | undefined
  AvailableColors: Array<string> | undefined
  Quantity: number
  CostPrice: number
  SellingPrice: number
  QuantityAlert: number
  Weight: string
  CategoryId?: number
}

export type ItemImageUploadResponseDTO = {
  Success: boolean
  Result: string | null
  StatusDesc: string
}

export type SystemImageUploadResponseDTO = {
  Success: boolean
  Result: string | null
  StatusDesc: string
}

export type StringResponseDTO = {
  Success: boolean
  Result: string | null
  StatusDesc: string
}

export type Transaction = {
  TransactionId: string
  Order: Order
  Amount: number
  TransactingCurrency: string
  Status: string
  DateCreated: string
  DateModified: string
  CreatedBy: number
  ModifiedBy: number
  Active: number
}

export type TransactionsResponseDTO = {
  Success: boolean
  Result: Array<Transaction> | null
  StatusDesc: string
}

export type OrderProductPayload = {
  ProductId: string
  Quantity: number
}

export type PlaceOrderPayload = {
  Products: Array<OrderProductPayload>
  PaymentMethodId: string
  OrderDate: string
  Currency: string
  CustomerId: string
}

export type ItemAlt = {
  ItemId: string
  ItemName: string
  Description: string
  Price: number
  Category: string
  Currency: string
  DateCreated: string
  DateModified: string
}

export type OrderItem = {
  OrderItemId: string
  OrderId: string
  Item: ItemAlt
  Quantity: number
  Status: string
  OrderDate: string
  Comment: string
}

export type Order = {
  OrderId: string
  OrderNumber: string
  Quantity: number
  Cost: number
  Currency: string
  Customer: UserGateway
  OrderDate: string
  OrderEndDate: string
  ReturnedDate: string
  DateCreated: string
  DateModified: string
  OrderDetails: Array<OrderItem>
}

export type Orders = {
  Count: number
  Data: Array<Order>
}

export type OrdersResponseDTO = {
  Success: boolean
  Result: Array<Order> | null
  StatusDesc: string
}

export type OrderResponseDTO = {
  Success: boolean
  Result: Order | null
  StatusDesc: string
}

// type AddCustomer struct {
//     Email       string
//     Name        string
//     PhoneNumber string
//     Location    string
//     IdType      string
//     IdNumber    string
//     ImagePath   string
// }

export type AddCustomer = {
  Email: string
  Name: string
  PhoneNumber: string
  Location: string
  IdType: string
  IdNumber: string
  ImagePath: string
  Category: string
}

export type AddUser = {
  Email: string
  Name: string
  PhoneNumber: string
  Location: string
  IdType: string
  IdNumber: string
  ImagePath: string
  RoleId: string
}

// type CustomerGateway struct {
// 	CustomerId           int64
// 	FullName             string
// 	Email                string
// 	PhoneNumber          string
// 	Location             string
// 	IdentificationType   *Identification_types
// 	IdentificationNumber string
// 	DateCreated          time.Time
// 	Status               int
// 	LastDeal             time.Time
// }

export type Identification_types = {
	IdentificationTypeId: number
	Name: string
	Code: string
	Active: number
}

export type Customer = {
  CustomerId: number
  FullName: string
  Email: string
  PhoneNumber: string
  Location: string
  IdentificationType: Identification_types
  IdentificationNumber: string
  DateCreated: string
  Status: number
  LastDeal: string
}

export type CustomerResponse = {
  Success: boolean
  Result: Customer | null
  StatusDesc: string
}

export type CustomersResponse = {
  Success: boolean
  Result: Array<Customer> | null
  StatusDesc: string
}

export type User = {
  UserId: number
  FullName: string
  Email: string
  PhoneNumber: string
  Location: string
  IdentificationType: Identification_types
  IdentificationNumber: string
  DateCreated: string
  Status: number
  LastDeal: string
}

export type UserResponse = {
  Success: boolean
  Result: User | null
  StatusDesc: string
}

export type UsersResponseDTO = {
  Success: boolean
  Result: Array<User> | null
  StatusDesc: string
}

// export type LoginResponse = {
//   Success: boolean;
//   StatusDesc: string;
//   Result?: any;
//   Value?: string;
//   User?: {
//     UserId: string;
//     Email: string;
//     FullName: string;
//   };
// }

export type ApplicationContextProps = {
  clearAll: ()=>void
  loading: boolean
  setLoading: Dispatch<React.SetStateAction<boolean>>
  categories: Array<Category>
  languages: Array<Language>
  fetchCategories: () => Promise<void>
  fetchLanguages: () => Promise<void>
  activeMenuItem: string
  setActiveMenu: (menuItem: string) => void
  roles: Array<Role>
  fetchRoles: () => Promise<void>
  addRole: (payload: AddRole) => Promise<RoleGatewayResponseDTO>
  actions: Array<ActionData>
  fetchActions: () => Promise<void>
  permissions: Array<PermissionData>
  fetchPermissions: () => Promise<void>
  updateRolePermission: (payload: UpdateRolePermissionRequest) => Promise<RoleGatewayResponseDTO>
  error: string
  setError: Dispatch<React.SetStateAction<string>>
  features: Array<Feature>,
  purposes: Array<Purpose>,
  setFeatures: Dispatch<React.SetStateAction<Array<Feature>>>
  setPurposes: Dispatch<React.SetStateAction<Array<Purpose>>>
  setItems: Dispatch<React.SetStateAction<Array<Item>>>
  setCategories: Dispatch<React.SetStateAction<Array<Category>>>
  items: Array<Item>
  fetchItems: () => Promise<void>
  fetchPurposes: () => Promise<void>
  fetchFeatures: () => Promise<void>
  selectedCategory: Category | null
  setSelectedCategory: Dispatch<React.SetStateAction<Category | null>>
  selectedItem: Item | null
  setSelectedItem: Dispatch<React.SetStateAction<Item | null>>
  selectedPurpose: Purpose | null
  setSelectedPurpose: Dispatch<React.SetStateAction<Purpose | null>>
  selectedFeature: Feature | null
  setSelectedFeature: Dispatch<React.SetStateAction<Feature | null>>
  addCategory: (payload: AddCategory) => Promise<CategoryResponseDTO>
  addFeature: (payload: AddFeature) => Promise<FeatureResponseDTO>
  addPurpose: (payload: AddPurpose) => Promise<PurposeResponseDTO>
  addItem: (payload: AddItem) => Promise<ItemResponseDTO>
  uploadItemImage: (file: File) => Promise<ItemImageUploadResponseDTO>
  deleteCategory: (id: string) => Promise<StringResponseDTO>
  deleteFeature: (id: string) => Promise<StringResponseDTO>
  deletePurpose: (id: string) => Promise<StringResponseDTO>
  deleteItem: (id: string) => Promise<StringResponseDTO>
  itemCount: number
  fetchSystemConfigs: (branchId: string) => Promise<SystemConfigsResponseDTO>
  branch: BranchData | null
  updateItem: (payload: EditItem) => Promise<ItemResponseDTO>
  fetchOrders: (order?: string) => Promise<void>
  fetchOrder: (id: string) => Promise<void>
  placeOrder: (payload: PlaceOrderPayload) => Promise<TransactionsResponseDTO>
  orders: Array<Order>
  order: Order | null
  users: Array<User>
  setUsers: Dispatch<React.SetStateAction<Array<User>>>
  selectedUser: User | null
  setSelectedUser: Dispatch<React.SetStateAction<User | null>>
  customers: Array<Customer>
  setCustomers: Dispatch<React.SetStateAction<Array<Customer>>>
  selectedCustomer: Customer | null
  setSelectedCustomer: Dispatch<React.SetStateAction<Customer | null>>
  fetchCustomers: () => Promise<void>
  addCustomer: (payload: AddCustomer) => Promise<CustomerResponse>
  fetchUsers: () => Promise<void>
  addUser: (payload: AddUser) => Promise<UserResponse>
  idTypes: Array<IdType>
  setIdTypes: Dispatch<React.SetStateAction<Array<IdType>>>
  fetchIdTypes: ()=> Promise<void>
  uploadSystemImage: (file: File, systemName: string) => Promise<SystemImageUploadResponseDTO>
  uploadUserImage: (file: File, systemName: string) => Promise<StringResponseDTO>
  applications: Array<ApplicationResp>
  setApplications: Dispatch<React.SetStateAction<Array<ApplicationResp>>>
  selectedApplication: ApplicationResp | null
  setSelectedApplication: Dispatch<React.SetStateAction<ApplicationResp | null>>
  fetchApplications: () => Promise<any>
  updateApplication: (id: string, payload: UpdateApplication) => Promise<ApplicationResponseDTO>
  updateApplicationTheme: (id: string, payload: UpdateApplicationThemePayload) => Promise<ApplicationResponseDTO>
  deleteApplication: (id: string) => Promise<StringResponseDTO>
  addApplication: (payload: AddApplication) => Promise<ApplicationResponseDTO>
  addTheme: (payload: AddTheme) => Promise<ThemeResponseDTO>
  addThemeConfig: (themeId: string, payload: AddThemeConfigPayload) => Promise<ThemeResponseDTO>
  removeTheme: (id: string) => Promise<ThemeResponseDTO>
  fetchThemes: () => Promise<any>
  themes: Array<ThemeResp>
  setThemes: Dispatch<React.SetStateAction<Array<ThemeResp>>>
  selectedTheme: ThemeResp | null
  setSelectedTheme: Dispatch<React.SetStateAction<ThemeResp | null>>
  shops: ShopResp[]
  setShops: Dispatch<React.SetStateAction<ShopResp[]>>
  fetchShops: () => Promise<ShopsResponse>
  fetchShop: (id: string) => Promise<ShopResponse>
  addShop: (payload: ShopRequestDTO) => Promise<ShopResponse>
  updateShop: (payload: ShopRequestDTO) => Promise<ShopResponse>
  deleteShop: (payload: { ShopId: string }) => Promise<ShopResponse>
  branches: BranchResp[]
  setBranches: Dispatch<React.SetStateAction<BranchResp[]>>
  fetchBranches: () => Promise<BranchesResponseDTO>
  addBranch: (payload: BranchRequestDTO) => Promise<BranchResponseDTO>
  updateBranch: (id: string, payload: BranchRequestDTO) => Promise<BranchResponseDTO>
  deleteBranch: (id: string) => Promise<StringResponseDTO>
  addShopBranch: (payload: ShopBranchRequestDTO) => Promise<ShopResponse>
  removeShopBranch: (payload: ShopBranchRequestDTO) => Promise<ShopResponse>
  addApplicationShop: (payload: ApplicationShopRequest) => Promise<ApplicationResponseDTO>
  removeApplicationShop: (payload: ApplicationShopRequest) => Promise<ApplicationResponseDTO>
  applicationShops: ApplicationShopResp[]
  setApplicationShops: Dispatch<React.SetStateAction<ApplicationShopResp[]>>
  fetchApplicationShops: () => Promise<ApplicationShopsResponse>
  shop: ShopResp | null
  setShop: Dispatch<React.SetStateAction<ShopResp | null>>
  fetchBranchById: (id: string) => Promise<BranchResponseDTO>
  toggleApplicationShopBanner: (payload: { ApplicationShopId: string, ShowBanner: boolean }) => Promise<ApplicationResponseDTO>
  updateApplicationShopBanner: (payload: { ApplicationShopId: string, BannerImages: string, BorderRadius: number }) => Promise<ApplicationResponseDTO>
  updateApplicationThemeSettings: (payload: { ApplicationId: string, ThemeColors: string, DefaultFontsize: string }) => Promise<ApplicationResponseDTO>
  fetchApplication: (id: string) => Promise<ApplicationResponseDTO>
  application: ApplicationResp | null
  setApplication: Dispatch<React.SetStateAction<ApplicationResp | null>>
}

export interface RegisterParams {
  Email: string;
  FirstName: string;
  LastName: string;
  PhoneNumber: string;
  Password: string;
  Dob: string;
  RoleId: string;
}

export type Feature = {
    FeatureId: Number | string
    FeatureName: string
    Description: string
    ImagePath: string
    Active: Number
    Visible: boolean
}

export type Purpose = {
    PurposeId: Number | string
    Purpose: string
    ImagePath: string
    Description: string
    Active: Number
    Visible: boolean
}

export type Category = {
    CategoryId: Number | string
    CategoryName: string
    Description: string
    ImagePath: string
    Icon: string
    Active: Number
}

export type IdType = {
    IdentificationTypeId: Number | string
    Name: string
    Code: string
}

export type Branch = {
  BranchId: number
  Branch: string
  Country: CountryData
  Location: string
  PhoneNumber: string
  DateCreated: string
}

export type CategoryMin = {
    CategoryId: Number | string
    CategoryName: string
    ImagePath: string
    Icon: string
}

export type Language = {
    languageId: Number
    name: string
    code: string
}

export type Video = {
    videoLogId: Number
    title: string
    description: string
    category: Category
    language: Language
    videoFile: string
    thumbnail: string
    created_at: string
    updated_at: string
}





export type AccountInfo = {
    accountHash: string
    token: string
    accountNumber: string
    accountName: string
  }

export type MerchantDetails = {
  id: string
  applicationReference: string,
  merchantName: string,
  merchantAddress: string,
  digitalAddress: string,
  merchantContact: string,
  merchantEmail: string,
  tin: string,
  natureOfBusiness: string,
  sourceOfFunds: string,
  sourceSystem: string,
  createdDate: string,
  lastModifiedDate: string,
  dateRegistered: string,
  dateEstablished: string,
  status: string,
  tradingName: string,
  individuals: Array<MerchantIndividuals>,
  documents: Array<MerchantDocuments>,
  accounts: Array<MerchantProduct>
  subMerchants: Array<SubAccount>
}

export interface LoginParams {
  email: string;
  password: string;
}

export type StoredAuthUser = {
  userId?: string
  email?: string
  fullName?: string
  username?: string
  phoneNumber?: string
  role?: string
  userType?: string
}

export type UserData = {
  username: string | undefined
  email: string | undefined
  fullName: string | undefined
  id: string | undefined
  phoneNumber: string | undefined
  resetPassword: boolean | undefined
  role: string | undefined
  status: string | undefined
  token: string | undefined
}

export type SortCodes = {
  id: number
  code: string
  description: string
  type: string
  status: string
}

export type TransactionWrapper = {
    txns: Array<Transactions>
  }
  
  export type MerchantAccountsWrapper = {
    merchantAccounts: Array<MerchantAccounts>
  }

  export type MerchantProduct = {
    product: string
    accountNumber: string
    balance: number
    interest: number
    accountStatus: string
  }

  
  export type Transactions = {
    transactionId: string
    transactionType: string
    transactionDate: string
    taxAmount: string
    status: string
    sortCode: string
    feeAmount: string
    amount: string
    destinationAccountNumber: string
    destination: string
    currency: string
  }

  export type TransactionsM = {
    transactionId: string
    transactionType: string
    transactionDate: string
    taxAmount: string
    status: string
    sortCode: string
    feeAmount: string
    amount: string
    sourceAccountNumber: string
    source: string
    destinationAccountNumber: string
    destination: string
    currency: string
  }

  export type Statement = {
    transactionId: string
    transactionType: string
    transactionDate: string
    runningBalance: number
    description: string
    debitAmount: number
    creditAmount: number
    sourceAccountNumber: string
  }


  export type StatementResponse = {
    accountNumber: string,
    statements: Array<Statement>,
  }
  
  export type MerchantAccounts = {
    requestId: string,
    applicationReference: string,
    merchantName: string,
    merchantAddress: string,
    digitalAddress: string,
    merchantContact: string,
    merchantEmail: string,
    tin: string,
    natureOfBusiness: string,
    sourceOfFunds: string,
    sourceSystem: string,
    createdDate: string,
    lastModifiedDate: string,
    dateRegistered: string,
    dateEstablished: string,
    status: string,
    tradingName: string,
    individuals: Array<MerchantIndividuals>,
    documents: Array<MerchantDocuments>,
    accounts: Array<MerchantProducts>
  }
  
  export type MerchantIndividuals = {
    id: number,
    merchantAccountReference: string,
    individualName:string,
    individualType:string,
    idNumber:string,
    phoneNumber: string,
    email: string,
    role: string,
    status: string
  }
  
  export type MerchantProducts = {
    product: string,
    accountNumber: string,
    balance: number,
    interest: number, 
    accountStatus: string
  }
  
  export type MerchantDocuments = {
    id: number,
    documentName: string,
    extension: string,
    contentType: string
  }
  
  export type Props = {
    merchantAccountsWrapper: MerchantAccountsWrapper
    transactionsWrapper: TransactionWrapper
  }

  export type PayrollType = {
    id: string
    title: string
    customerAccountNumber: string
    totalAmount: number | undefined
    totalCharge: number | undefined
    status: string
    username: string
    comments: string
    createdDate: string
    dateProcessed: string | undefined
    chargeStatus: string | undefined
    earmarkReference: string | undefined
    taxAmount: number | undefined
    taxStatus: string | undefined
    type: string
    recipients: Array<PayrollRecipient>
  }

  export type PayrollRecipient = {
    id: string
    institution: string
    sortCode: string
    accountNumber: string
    accountName: string
    amount: number
    charge: number
    narrative: string
    status: string
    taxAmount: number | undefined
    taxStatus: string | undefined
    transactionId: string | undefined
  }

export type SubAccount = {
  firstName: string
  lastName: string
  paymentLink: string
  status: string
  phoneNumber: string
  uniqueId: string
  accountNumber: string
  createdDate: string
}

export type CreateSubAccount = {
  firstName: string
  lastName: string
  merchantReference: string
  phoneNumber: string
  uniqueId: string
}

export type CurrencyData = {
  CurrencyId: number
  Symbol: string
  Currency: string
}

export type CountryData = {
  Country: string
  CountryCode: string
  Currency: CurrencyData
}

export type BranchData = {
  BranchId: number
  Branch: string
  Country: CountryData
  Location: string
  PhoneNumber: string
  DateCreated: string
}

export type SystemData = {
  Branch: BranchData
}

export type SystemConfigsResponseDTO = {
  Success: boolean
  Result: SystemData | null
  StatusDesc: string
}

/**
 * Application & Theme Types
 */

export type ThemeConfigPersonalResp = {
  ThemeConfigCode: string
  ThemeProperties: string
  ShowBanner: boolean
  BannerImages: string
  BorderRadius: number
  DateCreated: string
  DateModified: string
  CreatedBy: number
  ModifiedBy: number
  Active: number
}

export type ThemeConfigs = {
  ThemeConfigCode: string
  ThemeProperties: string
  DateCreated: string
  DateModified: string
  CreatedBy: number
  ModifiedBy: number
  Active: number
}
export type ThemePersonalConfigs = {
  ThemeConfigCode: string
  ThemeProperties: string
  DateCreated: string
  DateModified: string
  CreatedBy: number
  ModifiedBy: number
  Active: number
}
export type ThemeResp = {
  ThemeId?: number
  ThemeCode: string
  ThemeName: string
  ThemeConfig?: ThemeConfigs[]
  Active?: number
}

export type ThemePersonalResp = {
  ThemeId?: number
  ThemeCode: string
  ThemeName: string
  ThemeConfig?: ThemeConfigPersonalResp[]
  Active?: number
}

export type AddTheme = {
  ThemeCode: string
  ThemeName: string
}

export type AddThemeConfigPayload = {
  Config: string
}

export type UpdateApplicationThemePayload = {
  ThemeCode: string
}

export type ThemeResponseDTO = {
  Success: boolean
  Result: ThemeResp | null
  StatusDesc: string
}

export type ThemeFormData = {
  ThemeId?: number
  ThemeCode: string
  ThemeName: string
  ThemeConfig?: ThemeConfigs[]
}

export type ApplicationCustomizeFormData = {
  ApplicationId?: number
  ApplicationName: string
  ApplicationLogo?: string
  ApplicationImage?: string
  ThemeColors?: string[]
  DefaultFontsize?: string
  ThemeCode: string
  DateCreated?: string
  DateModified?: string
  Active?: number
}

export type ApplicationFormData = {
  ApplicationCode: string
  ApplicationName: string
  ApplicationLogo: string
  ThemeColors: string
  DefaultFontsize: string
  ApplicationImage: string
  ThemeCode: string
}

export type ApplicationResp = {
  ApplicationId?: string
  ApplicationCode: string
  ApplicationName: string
  ApplicationLogo: string
  ThemeColors: string
  DefaultFontsize: string
  ApplicationImage: string
  DateCreated?: string
  DateModified?: string
  Active?: number
  Theme?: ThemePersonalResp
  Shops?: ShopResp[]
}

export type ApplicationResponseDTO = {
  Success: boolean
  Result: ApplicationResp | null
  StatusDesc: string
}

export type ApplicationsData = {
  Data: ApplicationResp[]
  Count: number
}

export type ApplicationsResponseDTO = {
  Success: boolean
  Result: ApplicationsData | null
  StatusDesc: string
}

export type ThemesData = {
  Data: ThemeResp[]
  Count: number
}

export type ThemesResponseDTO = {
  Success: boolean
  Result: ThemeResp[] | null
  StatusDesc: string
}

export type AddApplication = {
  ApplicationName: string
  ApplicationLogo: string
  ThemeColors: string
  DefaultFontsize: string
  ApplicationImage: string
  ThemeCode: string
}

export type UpdateApplication = {
  ApplicationName: string
  ApplicationLogo: string
  ThemeColors: string
  DefaultFontsize: string
  ApplicationImage: string
  ThemeCode: string
  UpdatedBy: number
}

export type ShopRequestDTO = {
  ShopId?: string
  ShopName: string
  ShopDescription: string
  ShopAssistantName: string
  ShopAssistantNumber: string
  ShopLocation: string
  PhoneNumber: string
  Email: string
  Image: string
}

export type ShopBranchRequestDTO = {
  BranchId: string
  ShopId: string
}

export type ApplicationShopRequest = {
  ApplicationId: string
  ShopId: string
}

export type BranchRequestDTO = {
  Branch: string
  CountryCode: string
  PhoneNumber: string
  Location: string
  BranchManager: number
}

export type BranchResp = {
  BranchId: number
  Branch: string
  Description?: string
  Location: string
  PhoneNumber: string
  DateCreated?: string
}

export type BranchResp2 = {
  BranchId: number
  BranchName: string
  Description?: string
  Location: string
  PhoneNumber: string
  DateCreated?: string
}

export type BranchesData = {
  Data: BranchResp[]
  Count: number
}

export type BranchResponseDTO = {
  Success: boolean
  Result: BranchData | null
  StatusDesc: string
}

export type BranchesResponseDTO = {
  Success: boolean
  Result: BranchesData | null
  StatusDesc: string
}

export type ShopBranchResp = {
  ShopBranch: BranchResp2
  ShopId: string
  BranchId: string
}

export type ShopResp = {
  ApplicationShopId?: string
  ShopId: string
  ShopName: string
  ShopDescription: string
  ShopAssistantName: string
  ShopAssistantNumber: string
  PhoneNumber: string
  Email: string
  Image: string
  ShopLocation: string
  ShowBanner?: boolean
  BannerImages?: string
  BorderRadius?: string
  ThemeColors?: string
  DefaultFontsize?: string
  ApplicationImage?: string
  DateCreated?: string
  DateModified?: string
  CreatedBy?: number
  ModifiedBy?: number
  Active?: number
  ShopBranches: ShopBranchResp[]
}

export type ShopResponse = {
  Success: boolean
  StatusDesc: string
  Result: ShopResp | null
}

export type ShopsResponse = {
  Success: boolean
  StatusDesc: string
  Result: ShopResp[]
}
