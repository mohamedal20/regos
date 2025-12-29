import { Category, Priority, ReservationType } from '../types';

export type Language = 'en' | 'ar';

export const translations = {
  en: {
    appTitle: 'Regus Associate Hub',
    appSubtitle: 'Community Management',
    tabs: {
      items: 'Missing Items',
      reservations: 'Reservations',
    },
    common: {
      exportPdf: 'Export PDF',
      add: 'Add',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      actions: 'Actions',
      clear: 'Clear',
      notes: 'Notes',
      search: 'Search',
      filter: 'Filter',
      noData: 'No data found.',
      confirmDelete: 'Are you sure you want to delete this item?',
      generatedOn: 'Generated on',
    },
    missingItems: {
      title: 'Missing Items Registry',
      subtitle: 'Track inventory requests for Cleaning, Office, and Pantry supplies.',
      addItem: 'Add Item',
      editItem: 'Edit Item',
      table: {
        item: 'Item Name',
        category: 'Category',
        qty: 'Qty',
        priority: 'Priority',
        recorded: 'Recorded',
        notes: 'Notes',
      },
      filters: {
        allCategories: 'All Categories',
        allPriorities: 'All Priorities',
      },
      placeholders: {
        name: 'e.g. Printer Paper A4',
        notes: 'Additional details...',
      }
    },
    reservations: {
      title: 'Reservation Schedule',
      subtitle: 'Manage bookings for Private Offices, Meeting Rooms, and Lounges.',
      addRes: 'New Reservation',
      editRes: 'Edit Reservation',
      table: {
        name: 'Full Name',
        contact: 'Contact',
        phone: 'Phone',
        email: 'Email',
        type: 'Type',
        room: 'Room/Office #',
        date: 'Date',
        time: 'Time',
        start: 'Start',
        end: 'End',
        notes: 'Notes',
      },
      filters: {
        allTypes: 'All Types',
      },
      placeholders: {
        name: 'Client Name',
      }
    },
    enums: {
      [Category.Cleaning]: 'Cleaning',
      [Category.Office]: 'Office',
      [Category.Pantry]: 'Pantry',
      [Category.Maintenance]: 'Maintenance',
      [Category.Other]: 'Other',
      [Priority.Low]: 'Low',
      [Priority.Medium]: 'Medium',
      [Priority.High]: 'High',
      [ReservationType.PrivateOffice]: 'Private Office',
      [ReservationType.MeetingRoom]: 'Meeting Room',
      [ReservationType.Lounge]: 'Lounge',
    }
  },
  ar: {
    appTitle: 'مركز شركاء ريجس',
    appSubtitle: 'إدارة المجتمع',
    tabs: {
      items: 'العناصر المفقودة',
      reservations: 'الحجوزات',
    },
    common: {
      exportPdf: 'تصدير PDF',
      add: 'إضافة',
      edit: 'تعديل',
      delete: 'حذف',
      save: 'حفظ',
      cancel: 'إلغاء',
      actions: 'إجراءات',
      clear: 'مسح',
      notes: 'ملاحظات',
      search: 'بحث',
      filter: 'تصفية',
      noData: 'لا توجد بيانات.',
      confirmDelete: 'هل أنت متأكد أنك تريد حذف هذا العنصر؟',
      generatedOn: 'تم الإنشاء في',
    },
    missingItems: {
      title: 'سجل العناصر المفقودة',
      subtitle: 'تتبع طلبات المخزون للتنظيف والمكتب والمؤن.',
      addItem: 'إضافة عنصر',
      editItem: 'تعديل عنصر',
      table: {
        item: 'اسم العنصر',
        category: 'الفئة',
        qty: 'الكمية',
        priority: 'الأولوية',
        recorded: 'تاريخ التسجيل',
        notes: 'ملاحظات',
      },
      filters: {
        allCategories: 'جميع الفئات',
        allPriorities: 'جميع الأولويات',
      },
      placeholders: {
        name: 'مثال: ورق طابعة A4',
        notes: 'تفاصيل إضافية...',
      }
    },
    reservations: {
      title: 'جدول الحجوزات',
      subtitle: 'إدارة حجوزات المكاتب الخاصة وغرف الاجتماعات والصالات.',
      addRes: 'حجز جديد',
      editRes: 'تعديل الحجز',
      table: {
        name: 'الاسم الكامل',
        contact: 'معلومات الاتصال',
        phone: 'الهاتف',
        email: 'البريد الإلكتروني',
        type: 'النوع',
        room: 'رقم الغرفة/المكتب',
        date: 'التاريخ',
        time: 'الوقت',
        start: 'البدء',
        end: 'الانتهاء',
        notes: 'ملاحظات',
      },
      filters: {
        allTypes: 'جميع الأنواع',
      },
      placeholders: {
        name: 'اسم العميل',
      }
    },
    enums: {
      [Category.Cleaning]: 'تنظيف',
      [Category.Office]: 'مكتب',
      [Category.Pantry]: 'مؤن',
      [Category.Maintenance]: 'صيانة',
      [Category.Other]: 'أخرى',
      [Priority.Low]: 'منخفض',
      [Priority.Medium]: 'متوسط',
      [Priority.High]: 'مرتفع',
      [ReservationType.PrivateOffice]: 'مكتب خاص',
      [ReservationType.MeetingRoom]: 'غرفة اجتماعات',
      [ReservationType.Lounge]: 'صالة',
    }
  }
};