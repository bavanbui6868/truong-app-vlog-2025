const headerNavLinks = [
  { href: '/', title: 'Trang chủ' },
  { href: '/blog', title: 'Bài viết' },
  { href: '/tags', title: 'Tags' },
  { href: '/projects', title: 'Khoá học' },
  { href: '/about', title: 'Về chúng tôi' },
  { href: '/admin', title: 'Admin', authRequired: true, requiredRoles: ['ADMIN', 'EDITOR'] },
]

export default headerNavLinks
