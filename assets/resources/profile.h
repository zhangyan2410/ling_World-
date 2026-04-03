#include <chrono>
#include <iostream>
#include <string>
#include <map>

class Profiler {
    using Clock = std::chrono::high_resolution_clock;
    using TimePoint = Clock::time_point;
    using Duration = std::chrono::microseconds;
    
private:
    std::string name;
    TimePoint start;
    
    // 统计数据
    static std::map<std::string, Duration> total_times;    // 总时间
    static std::map<std::string, size_t> call_counts;      // 调用次数
    
public:
    // 构造函数开始计时
    Profiler(const std::string& n) : name(n), start(Clock::now()) {}
    
    // 析构函数结束计时并更新统计
    ~Profiler() {
        auto duration = std::chrono::duration_cast<Duration>(
            Clock::now() - start
        );
        total_times[name] += duration;
        call_counts[name]++;
    }
    
    // 打印统计信息
    static void printStats() {
        std::cout << "\n=== Performance Statistics ===\n";
        for (const auto& [func_name, total_time] : total_times) {
            size_t calls = call_counts[func_name];
            double avg_time = calls > 0 ? 
                total_time.count() / static_cast<double>(calls) : 0.0;
            
            std::cout << "Function: " << func_name << "\n"
                     << "  Calls: " << calls << "\n"
                     << "  Total Time: " << total_time.count() << " us\n"
                     << "  Average Time: " << avg_time << " us\n\n";
        }
    }
    
    // 清除统计数据
    static void reset() {
        total_times.clear();
        call_counts.clear();
    }
};

// 静态成员初始化
std::map<std::string, Profiler::Duration> Profiler::total_times;
std::map<std::string, size_t> Profiler::call_counts;

// 使用示例
void processMessage() {
    Profiler p("processMessage");
    // ... 处理消息 ...
    std::this_thread::sleep_for(std::chrono::milliseconds(10));
}
