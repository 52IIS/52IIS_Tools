<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'

const { t } = useI18n()

const title = computed(() => t('tools.httpstatuscode.title'))

const getHttpDesc = (codeStr: string) => {
  const num = codeStr.split(' ')[0]
  return t(`tools.httpstatuscode.data.${num}`) || ''
}

const tableDataControlOne = computed(() => [
  {code:"100 Continue",desc:getHttpDesc("100 Continue")},
  {code:"101 Switching Protocols",desc:getHttpDesc("101 Switching Protocols")},
  {code:"102 Processing",desc:getHttpDesc("102 Processing")},
])

const tableDataControlTwo = computed(() => [
  {code:"200 OK",desc:getHttpDesc("200 OK")},
  {code:"201 Created",desc:getHttpDesc("201 Created")},
  {code:"202 Accepted",desc:getHttpDesc("202 Accepted")},
  {code:"203 Non-Authoritative Information",desc:getHttpDesc("203 Non-Authoritative Information")},
  {code:"204 No Content",desc:getHttpDesc("204 No Content")},
  {code:"205 Reset Content",desc:getHttpDesc("205 Reset Content")},
  {code:"206 Partial Content",desc:getHttpDesc("206 Partial Content")},
  {code:"207 Multi-Status",desc:getHttpDesc("207 Multi-Status")},
  {code:"208 Already Reported",desc:getHttpDesc("208 Already Reported")},
  {code:"226 IM Used",desc:getHttpDesc("226 IM Used")},
])

const tableDataControlThree = computed(() => [
  {code:"300 Multiple Choices",desc:getHttpDesc("300 Multiple Choices")},
  {code:"301 Moved Permanently",desc:getHttpDesc("301 Moved Permanently")},
  {code:"302 Move Temporarily",desc:getHttpDesc("302 Move Temporarily")},
  {code:"303 See Other",desc:getHttpDesc("303 See Other")},
  {code:"304 Not Modified",desc:getHttpDesc("304 Not Modified")},
  {code:"305 Use Proxy",desc:getHttpDesc("305 Use Proxy")},
  {code:"306 Switch Proxy",desc:getHttpDesc("306 Switch Proxy")},
  {code:"307 Temporary Redirect",desc:getHttpDesc("307 Temporary Redirect")},
  {code:"308 Permanent Redirect",desc:getHttpDesc("308 Permanent Redirect")},
])

const tableDataControlFour = computed(() => [
  {code:"400 Bad Request",desc:getHttpDesc("400 Bad Request")},
  {code:"401 Unauthorized",desc:getHttpDesc("401 Unauthorized")},
  {code:"402 Payment Required",desc:getHttpDesc("402 Payment Required")},
  {code:"403 Forbidden",desc:getHttpDesc("403 Forbidden")},
  {code:"404 Not Found",desc:getHttpDesc("404 Not Found")},
  {code:"405 Method Not Allowed",desc:getHttpDesc("405 Method Not Allowed")},
  {code:"406 Not Acceptable",desc:getHttpDesc("406 Not Acceptable")},
  {code:"407 Proxy Authentication Required",desc:getHttpDesc("407 Proxy Authentication Required")},
  {code:"408 Request Timeout",desc:getHttpDesc("408 Request Timeout")},
  {code:"409 Conflict",desc:getHttpDesc("409 Conflict")},
  {code:"410 Gone",desc:getHttpDesc("410 Gone")},
  {code:"411 Length Required",desc:getHttpDesc("411 Length Required")},
  {code:"412 Precondition Failed",desc:getHttpDesc("412 Precondition Failed")},
  {code:"413 Request Entity Too Large",desc:getHttpDesc("413 Request Entity Too Large")},
  {code:"414 Request-URI Too Long",desc:getHttpDesc("414 Request-URI Too Long")},
  {code:"415 Unsupported Media Type",desc:getHttpDesc("415 Unsupported Media Type")},
  {code:"416 Requested Range Not Satisfiable",desc:getHttpDesc("416 Requested Range Not Satisfiable")},
  {code:"417 Expectation Failed",desc:getHttpDesc("417 Expectation Failed")},
  {code:"418 I'm a teapot",desc:getHttpDesc("418 I'm a teapot")},
  {code:"421 Misdirected Request",desc:getHttpDesc("421 Misdirected Request")},
  {code:"422 Unprocessable Entity",desc:getHttpDesc("422 Unprocessable Entity")},
  {code:"423 Locked",desc:getHttpDesc("423 Locked")},
  {code:"424 Failed Dependency",desc:getHttpDesc("424 Failed Dependency")},
  {code:"425 Too Early",desc:getHttpDesc("425 Too Early")},
  {code:"426 Upgrade Required",desc:getHttpDesc("426 Upgrade Required")},
  {code:"429 Too Many Requests",desc:getHttpDesc("429 Too Many Requests")},
  {code:"431 Request Header Fields Too Large",desc:getHttpDesc("431 Request Header Fields Too Large")},
  {code:"449 Retry With",desc:getHttpDesc("449 Retry With")},
  {code:"451 Unavailable For Legal Reasons",desc:getHttpDesc("451 Unavailable For Legal Reasons")},
])

const tableDataControlFive = computed(() => [
  {code:"500 Internal Server Error",desc:getHttpDesc("500 Internal Server Error")},
  {code:"501 Not Implemented",desc:getHttpDesc("501 Not Implemented")},
  {code:"502 Bad Gateway",desc:getHttpDesc("502 Bad Gateway")},
  {code:"503 Service Unavailable",desc:getHttpDesc("503 Service Unavailable")},
  {code:"504 Gateway Timeout",desc:getHttpDesc("504 Gateway Timeout")},
  {code:"505 HTTP Version Not Supported",desc:getHttpDesc("505 HTTP Version Not Supported")},
  {code:"506 Variant Also Negotiates",desc:getHttpDesc("506 Variant Also Negotiates")},
  {code:"507 Insufficient Storage",desc:getHttpDesc("507 Insufficient Storage")},
  {code:"509 Bandwidth Limit Exceeded",desc:getHttpDesc("509 Bandwidth Limit Exceeded")},
  {code:"510 Not Extended",desc:getHttpDesc("510 Not Extended")},
  {code:"511 Network Authentication Required",desc:getHttpDesc("511 Network Authentication Required")},
])
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="title"></DetailHeader>

    <div class="p-4 rounded-2xl bg-white">
      <el-table :data="tableDataControlOne" class="w-full mb-3">
        <el-table-column :label="t('tools.httpstatuscode.ui.category1xx')" align="center">
          <el-table-column prop="code" :label="t('tools.httpstatuscode.ui.statusCode')" width="270" />
          <el-table-column prop="desc" :label="t('tools.httpstatuscode.ui.meaning')" />
        </el-table-column>
      </el-table>

      <el-table :data="tableDataControlTwo" class="w-full mb-3">
        <el-table-column :label="t('tools.httpstatuscode.ui.category2xx')" align="center">
          <el-table-column prop="code" :label="t('tools.httpstatuscode.ui.statusCode')" width="270" />
          <el-table-column prop="desc" :label="t('tools.httpstatuscode.ui.meaning')"/>
        </el-table-column>
      </el-table>

      <el-table :data="tableDataControlThree" class="w-full mb-3">
        <el-table-column :label="t('tools.httpstatuscode.ui.category3xx')" align="center">
          <el-table-column prop="code" :label="t('tools.httpstatuscode.ui.statusCode')" width="270" />
          <el-table-column prop="desc" :label="t('tools.httpstatuscode.ui.meaning')"/>
        </el-table-column>
      </el-table>

      <el-table :data="tableDataControlFour" class="w-full mb-3">
        <el-table-column :label="t('tools.httpstatuscode.ui.category4xx')" align="center">
          <el-table-column prop="code" :label="t('tools.httpstatuscode.ui.statusCode')" width="270" />
          <el-table-column prop="desc" :label="t('tools.httpstatuscode.ui.meaning')"/>
        </el-table-column>
      </el-table>

      <el-table :data="tableDataControlFive" class="w-full mb-3">
        <el-table-column :label="t('tools.httpstatuscode.ui.category5xx')" align="center">
          <el-table-column prop="code" :label="t('tools.httpstatuscode.ui.statusCode')" width="270" />
          <el-table-column prop="desc" :label="t('tools.httpstatuscode.ui.meaning')"/>
        </el-table-column>
      </el-table>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.httpstatuscode.ui.description')">
      <el-text>
        {{ t('tools.httpstatuscode.ui.fullDesc') }}
      </el-text> 
    </ToolDetail>
  </div>
</template>

<style scoped>

</style>
