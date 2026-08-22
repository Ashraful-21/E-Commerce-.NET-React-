namespace online_store_backend.DTOs.Common
{
    // Wraps any list response with paging info. Reuse this for Categories, Orders, Users, etc.
    public class PagedResultDto<T>
    {
        public List<T> Items { get; set; } = new();
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
        public int TotalCount { get; set; }
        public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);
    }

    // Query params shared by list endpoints: paging + basic sort (it will be needed for Products, Categories, Orders, Users, etc.)
    public class ProductQueryDto
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public string? Search { get; set; }
        public int? CategoryId { get; set; }
        public int? BrandId { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public string? SortBy { get; set; } = "newest"; // "newest" | "price_asc" | "price_desc" | "name"
    }
}
