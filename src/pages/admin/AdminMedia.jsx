import { Images } from "lucide-react";

import MediaLibrary from "../../components/admin/MediaLibrary";

const AdminMedia = () => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
          <Images className="h-5 w-5 text-[#0796A8]" />
          Media Library
        </h1>
        <p className="text-xs text-slate-500">
          All blog images are stored as optimized WebP (max 1600px wide) and served from the API. Upload
          JPG, PNG, WebP, AVIF, GIF or TIFF up to 8 MB. Images used by a post cannot be deleted.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
        <MediaLibrary mode="page" />
      </div>
    </div>
  );
};

export default AdminMedia;
