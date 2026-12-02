import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Quote, UserRound } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/hooks/useLanguage";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { ColleagueFeedback as ColleagueFeedbackItem } from "@shared/schema";

export default function ColleagueFeedback() {
  const { t, language } = useLanguage();
  const { data } = useQuery<{ feedback: ColleagueFeedbackItem[] }>({
    queryKey: ["/api/colleague-feedback", language],
    queryFn: () =>
      apiRequest("GET", `/api/colleague-feedback?language=${language}`).then((res) =>
        res.json(),
      ),
  });
  const items = data?.feedback ?? [];
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  if (items.length === 0) return null;

  return (
    <Carousel setApi={setApi} opts={{ align: "start" }} className="w-full">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="min-w-0">
          <h4 className="text-sm sm:text-base font-semibold text-gray-800">
            {t.colleagueFeedbackTitle}
          </h4>
          <span className="text-xs text-gray-500">{t.colleagueFeedbackAnonymous}</span>
        </div>
        {items.length > 1 && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <CarouselPrevious className="static translate-y-0 h-7 w-7" />
            <CarouselNext className="static translate-y-0 h-7 w-7" />
          </div>
        )}
      </div>
      <CarouselContent className="-ml-2 sm:-ml-3">
        {items.map((item) => (
          <CarouselItem key={item.id} className="pl-2 sm:pl-3 basis-[85%] sm:basis-1/2">
            <div className="relative h-full flex flex-col bg-white border border-gray-200 rounded-xl p-3 sm:p-4 shadow-sm">
              <Quote className="absolute top-3 right-3 w-4 h-4 text-blue-200" />
              <span className="self-start mb-2 px-2 py-0.5 bg-blue-50 text-blue-700 text-[11px] font-medium rounded-full">
                {item.theme}
              </span>
              <p className="flex-1 text-xs sm:text-sm text-gray-700 leading-relaxed pr-5">
                “{item.content}”
              </p>
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <UserRound className="w-4 h-4 text-gray-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">
                    {item.relationship}
                  </p>
                  {item.context && (
                    <p className="text-[11px] text-gray-500 truncate">{item.context}</p>
                  )}
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {items.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-3">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => api?.scrollTo(index)}
              aria-label={`${index + 1} / ${items.length}`}
              className={`h-1.5 rounded-full transition-all ${
                index === current ? "w-4 bg-blue-500" : "w-1.5 bg-gray-300"
              }`}
            />
          ))}
        </div>
      )}
    </Carousel>
  );
}
