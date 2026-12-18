import { Sequelize } from 'sequelize';
import { sequelize } from '../config/database.js';
import defineUsersModel from '../models/users.model.js';
import defineProductModel from '../models/products.model.js';
import defineCustomerModel from '../models/customers.model.js';
import defineFollowUpModel from '../models/followUps.model.js';
import defineInvoiceModel from '../models/invoices.model.js';
import defineServiceModel from '../models/services.model.js';
import defineGroupPurchaseModel from '../models/groupPurchases.model.js';
import definePurchaseHistoryModel from '../models/purchaseHistories.model.js';
import defineVideoTestimonialModel from '../models/videoTestimonials.model.js';
import defineGalleryModel from '../models/gallery.model.js';
import defineFranchiseProductsSaleHistoryModel from '../models/franchiseProductSales.model.js';
import defineDealerProductsSaleHistoryModel from '../models/dealerProductSales.model.js';
import defineContactUsModel from '../models/contactUs.model.js';
import defineCategoryModel from '../models/categories.model.js';
import defineAssignedProductsModel from '../models/assignedProducts.model.js';
import defineAMCContractModel from '../models/amcContracts.model.js';
import defineExpiryAMCModel from '../models/expiryAmc.model.js';

const db = {
  sequelize,
  Sequelize,
  models: {},
};

db.models.UsersModel = defineUsersModel(sequelize, Sequelize.DataTypes);
db.models.ProductModel = defineProductModel(sequelize, Sequelize.DataTypes);
db.models.CustomerModel = defineCustomerModel(sequelize, Sequelize.DataTypes);
db.models.FollowUpModel = defineFollowUpModel(sequelize, Sequelize.DataTypes);
db.models.InvoiceModel = defineInvoiceModel(sequelize, Sequelize.DataTypes);
db.models.ServiceModel = defineServiceModel(sequelize, Sequelize.DataTypes);
db.models.GroupPurchaseModel = defineGroupPurchaseModel(sequelize, Sequelize.DataTypes);
db.models.PurchaseHistoryModel = definePurchaseHistoryModel(sequelize, Sequelize.DataTypes);
db.models.VideoTestimonialModel = defineVideoTestimonialModel(sequelize, Sequelize.DataTypes);
db.models.GalleryModel = defineGalleryModel(sequelize, Sequelize.DataTypes);
db.models.FranchiseProductsSaleHistoryModel = defineFranchiseProductsSaleHistoryModel(
  sequelize,
  Sequelize.DataTypes
);
db.models.DealerProductsSaleHistoryModel = defineDealerProductsSaleHistoryModel(
  sequelize,
  Sequelize.DataTypes
);
db.models.ContactUsModel = defineContactUsModel(sequelize, Sequelize.DataTypes);
db.models.CategoryModel = defineCategoryModel(sequelize, Sequelize.DataTypes);
db.models.AssignedProductsModel = defineAssignedProductsModel(sequelize, Sequelize.DataTypes);
db.models.AMCContractModel = defineAMCContractModel(sequelize, Sequelize.DataTypes);
db.models.ExpiryAMCModel = defineExpiryAMCModel(sequelize, Sequelize.DataTypes);

Object.values(db.models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(db.models);
  }
});

export default db;
